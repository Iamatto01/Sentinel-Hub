import type { Prisma } from '@prisma/client';
import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import {
  ensureDefaultReportTemplate,
  generateSequenceCode,
  loadFileLookupForReports,
  REPORT_INCLUDE,
  serializeReportTemplate,
  serializeServiceReport,
} from '@/lib/field-service-server';
import { createReportSchema } from '@/lib/field-service-validation';
import {
  AuthError,
  isStaffRole,
  requireAuth,
  requireStaff,
  resolveTenantContext,
} from '@/lib/rbac';
import {
  getClientIp,
  parseFieldsAndFiles,
  saveUploadedFileObject,
} from '@/lib/request-helpers';

export const dynamic = 'force-dynamic';

function normalizeMultipartReportFields(raw: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...raw };
  for (const key of ['answersJson', 'techSignJson', 'clientSignJson']) {
    const val = out[key];
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (!trimmed || trimmed === 'null') {
        out[key] = undefined;
      } else {
        try {
          out[key] = JSON.parse(trimmed);
        } catch {
          // Leave as string so Zod returns a clear 400 validation error
        }
      }
    }
  }
  return out;
}

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const sp = req.nextUrl.searchParams;
    const orgIdFilter = isStaffRole(session.user.staffRole) ? sp.get('orgId')?.trim() || null : null;
    const statusFilter = sp.get('status')?.trim().toUpperCase() || null;

    const payload = await withTenantContext(tenantCtx, async (tx) => {
      const defaultTemplate = await ensureDefaultReportTemplate(tx);
      const templates = await tx.reportTemplate.findMany({
        where: { isActive: true },
        orderBy: [{ version: 'desc' }, { createdAt: 'asc' }],
      });

      const reportWhere: Record<string, unknown> = {};
      if (orgIdFilter) reportWhere.orgId = orgIdFilter;
      if (
        statusFilter &&
        ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'].includes(statusFilter)
      ) {
        reportWhere.status = statusFilter;
      }

      const [reports, machines] = await Promise.all([
        tx.serviceReport.findMany({
          where: reportWhere,
          include: REPORT_INCLUDE,
          orderBy: [{ updatedAt: 'desc' }],
        }),
        tx.machine.findMany({
          where: orgIdFilter ? { orgId: orgIdFilter } : undefined,
          select: {
            id: true,
            orgId: true,
            name: true,
            registrationNo: true,
            serialNo: true,
            category: true,
            machineType: true,
            capacityOrPressure: true,
            organisation: { select: { name: true } },
          },
          orderBy: [{ registrationNo: 'asc' }],
        }),
      ]);

      const fileLookup = await loadFileLookupForReports(tx, reports);

      return {
        reports: reports.map((r) => serializeServiceReport(r, fileLookup)),
        templates: (templates.length > 0 ? templates : [defaultTemplate]).map(
          serializeReportTemplate
        ),
        machines: machines.map((m) => ({
          id: m.id,
          orgId: m.orgId,
          organisationName: m.organisation.name,
          name: m.name,
          registrationNo: m.registrationNo,
          serialNo: m.serialNo,
          category: m.category,
          machineType: m.machineType,
          capacityOrPressure: m.capacityOrPressure,
        })),
      };
    });

    return NextResponse.json(payload);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[reports GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load service reports' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireStaff();
    const ip = getClientIp(req);
    const { fields, files } = await parseFieldsAndFiles(req);
    const normalizedFields = normalizeMultipartReportFields(fields);

    const parsed = createReportSchema.safeParse(normalizedFields);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid service report input' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const reportNo = input.reportNo || generateSequenceCode('FSR');

    const created = await withTenantContext(
      { isStaff: true, orgId: input.orgId ?? session.activeOrgId ?? null },
      async (tx) => {
        const machine = await tx.machine.findUnique({
          where: { id: input.machineId },
          select: { id: true, orgId: true },
        });
        if (!machine) {
          throw new AuthError('Selected machine not found', 404);
        }
        if (input.orgId && input.orgId !== machine.orgId) {
          throw new AuthError('Selected machine does not belong to the specified organisation', 400);
        }
        const targetOrgId = machine.orgId;

        if (input.jobId) {
          const job = await tx.job.findUnique({
            where: { id: input.jobId },
            select: { id: true, orgId: true, status: true },
          });
          if (!job || job.orgId !== targetOrgId) {
            throw new AuthError('Selected job does not belong to this machine organisation', 400);
          }
          if (job.status === 'SCHEDULED') {
            await tx.job.update({
              where: { id: job.id },
              data: { status: 'IN_PROGRESS' },
            });
          }
        }

        const template = input.templateId
          ? await tx.reportTemplate.findUnique({ where: { id: input.templateId } })
          : null;
        const resolvedTemplate = template ?? (await ensureDefaultReportTemplate(tx));

        const dup = await tx.serviceReport.findUnique({
          where: { reportNo },
          select: { id: true },
        });
        if (dup) {
          throw new AuthError(`Report number ${reportNo} already exists`, 409);
        }

        const baseAnswers = input.answersJson ?? {
          checklist: [],
          readings: {},
          photoFileIds: [],
        };

        // Verify any pre-existing photoFileIds belong to targetOrgId
        const verifiedPhotoIds: string[] = [];
        if (baseAnswers.photoFileIds.length > 0) {
          const validFiles = await tx.fileObject.findMany({
            where: { id: { in: baseAnswers.photoFileIds }, orgId: targetOrgId },
            select: { id: true },
          });
          const validSet = new Set(validFiles.map((f) => f.id));
          for (const fid of baseAnswers.photoFileIds) {
            if (validSet.has(fid) && !verifiedPhotoIds.includes(fid)) {
              verifiedPhotoIds.push(fid);
            }
          }
        }

        // Save any newly uploaded photo files
        for (const [key, file] of Object.entries(files)) {
          if (!key.startsWith('photo')) continue;
          const saved = await saveUploadedFileObject(tx, {
            orgId: targetOrgId,
            file,
            uploadedById: session.user.id,
            allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
          });
          verifiedPhotoIds.push(saved.id);
        }

        const mergedAnswers = {
          ...baseAnswers,
          photoFileIds: verifiedPhotoIds,
        };

        const row = await tx.serviceReport.create({
          data: {
            orgId: targetOrgId,
            jobId: input.jobId ?? null,
            machineId: machine.id,
            templateId: resolvedTemplate.id,
            reportNo,
            status: input.status,
            answersJson: mergedAnswers as unknown as Prisma.InputJsonValue,
            findings: input.findings ?? null,
            techSignJson:
              input.techSignJson !== undefined
                ? (input.techSignJson as unknown as Prisma.InputJsonValue)
                : undefined,
            clientSignJson:
              input.clientSignJson !== undefined
                ? (input.clientSignJson as unknown as Prisma.InputJsonValue)
                : undefined,
            technicianId: session.user.id,
          },
          include: REPORT_INCLUDE,
        });

        const fileLookup = await loadFileLookupForReports(tx, [row]);
        return serializeServiceReport(row, fileLookup);
      }
    );

    await writeAuditLog({
      actorId: session.user.id,
      orgId: created.orgId,
      action: created.status === 'SUBMITTED' ? 'SERVICE_REPORT_SUBMITTED' : 'SERVICE_REPORT_CREATED',
      entityType: 'ServiceReport',
      entityId: created.id,
      ip,
      after: {
        reportNo: created.reportNo,
        status: created.status,
        machineId: created.machineId,
        jobId: created.jobId,
        photoCount: created.photos.length,
      },
    });

    return NextResponse.json({ report: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    if (err instanceof Error && /Unsupported file format|exceeds maximum size/.test(err.message)) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error('[reports POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to save service report' }, { status: 500 });
  }
}
