import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import {
  generateSequenceCode,
  isAdminStaff,
  JOB_INCLUDE,
  serializeJob,
} from '@/lib/field-service-server';
import { createJobSchema } from '@/lib/field-service-validation';
import {
  AuthError,
  isStaffRole,
  requireAuth,
  requireStaff,
  resolveTenantContext,
} from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const sp = req.nextUrl.searchParams;
    const statusFilter = sp.get('status')?.trim().toUpperCase() || null;
    const orgIdFilter = isStaffRole(session.user.staffRole) ? sp.get('orgId')?.trim() || null : null;

    const jobs = await withTenantContext(tenantCtx, async (tx) => {
      const where: Record<string, unknown> = {};
      if (session.user.staffRole === 'TECHNICIAN') {
        where.technicianId = session.user.id;
      }
      if (orgIdFilter) {
        where.orgId = orgIdFilter;
      }
      if (
        statusFilter &&
        ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].includes(statusFilter)
      ) {
        where.status = statusFilter;
      }

      return tx.job.findMany({
        where,
        include: JOB_INCLUDE,
        orderBy: [{ scheduledAt: 'desc' }, { createdAt: 'desc' }],
      });
    });

    return NextResponse.json({
      jobs: jobs.map((j) => serializeJob(j)),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[jobs GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load jobs' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);
    const ip = getClientIp(req);

    const body = (await req.json().catch(() => null)) as unknown;
    const parsed = createJobSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid job input' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const uniqueMachineIds = Array.from(new Set(input.machineIds));
    const jobNo = input.jobNo || generateSequenceCode('JOB');

    const created = await withTenantContext(
      { isStaff: true, orgId: input.orgId },
      async (tx) => {
        const org = await tx.organisation.findUnique({
          where: { id: input.orgId },
          select: { id: true },
        });
        if (!org) {
          throw new AuthError('Selected client organisation not found', 404);
        }

        const machines = await tx.machine.findMany({
          where: { id: { in: uniqueMachineIds }, orgId: input.orgId },
          select: { id: true },
        });
        if (machines.length !== uniqueMachineIds.length) {
          throw new AuthError('One or more selected machines do not belong to this organisation', 400);
        }

        if (input.technicianId) {
          const tech = await tx.user.findUnique({
            where: { id: input.technicianId },
            select: { id: true, staffRole: true, isActive: true },
          });
          if (!tech || !tech.isActive || tech.staffRole === 'NONE') {
            throw new AuthError('Selected technician must be an active staff account', 400);
          }
        }

        const dup = await tx.job.findUnique({
          where: { jobNo },
          select: { id: true },
        });
        if (dup) {
          throw new AuthError(`Job number ${jobNo} already exists`, 409);
        }

        return tx.job.create({
          data: {
            orgId: input.orgId,
            jobNo,
            type: input.type,
            status: 'SCHEDULED',
            scheduledAt: input.scheduledAt,
            technicianId: input.technicianId ?? null,
            notes: input.notes ?? null,
            machines: {
              connect: uniqueMachineIds.map((id) => ({ id })),
            },
          },
          include: JOB_INCLUDE,
        });
      }
    );

    await writeAuditLog({
      actorId: session.user.id,
      orgId: created.orgId,
      action: 'JOB_CREATED',
      entityType: 'Job',
      entityId: created.id,
      ip,
      after: {
        jobNo: created.jobNo,
        type: created.type,
        status: created.status,
        technicianId: created.technicianId,
        machineIds: uniqueMachineIds,
      },
    });

    if (!isAdminStaff(session.user.staffRole)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({ job: serializeJob(created) }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[jobs POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to schedule job' }, { status: 500 });
  }
}
