import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import {
  loadFileLookupForReports,
  REPORT_INCLUDE,
  serializeServiceReport,
} from '@/lib/field-service-server';
import { approveReportSchema } from '@/lib/field-service-validation';
import { AuthError, requireStaff, resolveTenantContext } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';

export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);

    const body = (await req.json().catch(() => null)) as unknown;
    const parsed = approveReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid approval payload' },
        { status: 400 }
      );
    }

    const { decision, comment } = parsed.data;

    const result = await withTenantContext(tenantCtx, async (tx) => {
      const existing = await tx.serviceReport.findUnique({
        where: { id },
        select: {
          id: true,
          orgId: true,
          jobId: true,
          machineId: true,
          status: true,
          findings: true,
        },
      });
      if (!existing) return null;

      if (existing.status === 'DRAFT') {
        throw new AuthError('Submit the draft report before approving or rejecting', 400);
      }

      const nextFindings =
        comment && decision === 'REJECTED'
          ? [existing.findings, `[Admin Review Comment]: ${comment}`].filter(Boolean).join('\n\n')
          : existing.findings;

      const updated = await tx.serviceReport.update({
        where: { id: existing.id },
        data: {
          status: decision,
          approvedById: session.user.id,
          approvedAt: new Date(),
          findings: nextFindings,
        },
        include: REPORT_INCLUDE,
      });

      // Auto-link / update related job when approved
      let linkedJobId = existing.jobId;
      if (decision === 'APPROVED') {
        if (linkedJobId) {
          await tx.job.updateMany({
            where: {
              id: linkedJobId,
              status: { in: ['SCHEDULED', 'IN_PROGRESS'] },
            },
            data: { status: 'COMPLETED' },
          });
        } else {
          // If an open job already exists for this org & machine, auto-link it
          const matchingJob = await tx.job.findFirst({
            where: {
              orgId: existing.orgId,
              status: { in: ['SCHEDULED', 'IN_PROGRESS'] },
              machines: { some: { id: existing.machineId } },
            },
            orderBy: { scheduledAt: 'asc' },
            select: { id: true },
          });
          if (matchingJob) {
            linkedJobId = matchingJob.id;
            await tx.serviceReport.update({
              where: { id: existing.id },
              data: { jobId: matchingJob.id },
            });
            await tx.job.update({
              where: { id: matchingJob.id },
              data: { status: 'COMPLETED' },
            });
          }
        }
      }

      const refreshed = await tx.serviceReport.findUniqueOrThrow({
        where: { id: updated.id },
        include: REPORT_INCLUDE,
      });
      const fileLookup = await loadFileLookupForReports(tx, [refreshed]);
      return {
        beforeStatus: existing.status,
        report: serializeServiceReport(refreshed, fileLookup),
      };
    });

    if (!result) {
      return NextResponse.json({ error: 'Service report not found' }, { status: 404 });
    }

    await writeAuditLog({
      actorId: session.user.id,
      orgId: result.report.orgId,
      action: decision === 'APPROVED' ? 'SERVICE_REPORT_APPROVED' : 'SERVICE_REPORT_REJECTED',
      entityType: 'ServiceReport',
      entityId: result.report.id,
      ip,
      before: { status: result.beforeStatus },
      after: {
        status: result.report.status,
        approvedById: session.user.id,
        jobId: result.report.jobId,
        comment: comment ?? null,
      },
    });

    return NextResponse.json({ report: result.report });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[reports/:id/approve POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to process report approval' }, { status: 500 });
  }
}
