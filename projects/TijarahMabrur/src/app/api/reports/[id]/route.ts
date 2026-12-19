import { Prisma } from '@prisma/client';
import { NextResponse, type NextRequest } from 'next/server';
import { isAdminStaff } from '@/lib/field-service-server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import {
  loadFileLookupForReports,
  REPORT_INCLUDE,
  serializeServiceReport,
} from '@/lib/field-service-server';
import { reportAnswersSchema, updateReportSchema } from '@/lib/field-service-validation';
import { AuthError, requireAuth, requireStaff, resolveTenantContext } from '@/lib/rbac';
import {
  getClientIp,
  parseFieldsAndFiles,
  saveUploadedFileObject,
} from '@/lib/request-helpers';

export const dynamic = 'force-dynamic';

function normalizeMultipartReportUpdate(raw: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...raw };
  for (const key of ['answersJson', 'techSignJson', 'clientSignJson']) {
    const val = out[key];
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (!trimmed) {
        delete out[key];
      } else if (trimmed === 'null') {
        out[key] = null;
      } else {
        try {
          out[key] = JSON.parse(trimmed);
        } catch {
          // Leave as string so Zod catches invalid JSON shape
        }
      }
    }
  }
  return out;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);

    const report = await withTenantContext(tenantCtx, async (tx) => {
      const row = await tx.serviceReport.findUnique({
        where: { id },
        include: REPORT_INCLUDE,
      });
      if (!row) return null;
      const fileLookup = await loadFileLookupForReports(tx, [row]);
      return serializeServiceReport(row, fileLookup);
    });

    if (!report) {
      return NextResponse.json({ error: 'Service report not found' }, { status: 404 });
    }

    return NextResponse.json({ report });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[reports/:id GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load service report' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireStaff();
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);
    const { fields, files } = await parseFieldsAndFiles(req);
    const normalizedFields = normalizeMultipartReportUpdate(fields);

    const parsed = updateReportSchema.safeParse(normalizedFields);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid service report update' },
        { status: 400 }
      );
    }

    const input = parsed.data;

    const result = await withTenantContext(tenantCtx, async (tx) => {
      const existing = await tx.serviceReport.findUnique({
        where: { id },
        select: {
          id: true,
          orgId: true,
          jobId: true,
          status: true,
          answersJson: true,
          findings: true,
        },
      });
      if (!existing) return null;

      if (existing.status === 'APPROVED') {
        throw new AuthError('Approved reports are locked and cannot be modified', 409);
      }

      if (input.jobId) {
        const job = await tx.job.findUnique({
          where: { id: input.jobId },
          select: { id: true, orgId: true },
        });
        if (!job || job.orgId !== existing.orgId) {
          throw new AuthError('Selected job does not belong to this report organisation', 400);
        }
      }

      const prevAnswersParsed = reportAnswersSchema.safeParse(existing.answersJson);
      const prevAnswers = prevAnswersParsed.success
        ? prevAnswersParsed.data
        : { checklist: [], readings: {}, photoFileIds: [] };

      const nextAnswersBase = input.answersJson ?? prevAnswers;
      const verifiedPhotoIds: string[] = [];

      if (nextAnswersBase.photoFileIds.length > 0) {
        const validFiles = await tx.fileObject.findMany({
          where: { id: { in: nextAnswersBase.photoFileIds }, orgId: existing.orgId },
          select: { id: true },
        });
        const validSet = new Set(validFiles.map((f) => f.id));
        for (const fid of nextAnswersBase.photoFileIds) {
          if (validSet.has(fid) && !verifiedPhotoIds.includes(fid)) {
            verifiedPhotoIds.push(fid);
          }
        }
      }

      for (const [key, file] of Object.entries(files)) {
        if (!key.startsWith('photo')) continue;
        const saved = await saveUploadedFileObject(tx, {
          orgId: existing.orgId,
          file,
          uploadedById: session.user.id,
          allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
        });
        verifiedPhotoIds.push(saved.id);
      }

      const mergedAnswers = {
        ...nextAnswersBase,
        photoFileIds: verifiedPhotoIds,
      };

      const updated = await tx.serviceReport.update({
        where: { id: existing.id },
        data: {
          jobId: input.jobId,
          status: input.status,
          answersJson: mergedAnswers as unknown as Prisma.InputJsonValue,
          findings: input.findings,
          techSignJson:
            input.techSignJson === undefined
              ? undefined
              : input.techSignJson === null
                ? Prisma.JsonNull
                : (input.techSignJson as unknown as Prisma.InputJsonValue),
          clientSignJson:
            input.clientSignJson === undefined
              ? undefined
              : input.clientSignJson === null
                ? Prisma.JsonNull
                : (input.clientSignJson as unknown as Prisma.InputJsonValue),
        },
        include: REPORT_INCLUDE,
      });

      const fileLookup = await loadFileLookupForReports(tx, [updated]);
      return {
        beforeStatus: existing.status,
        report: serializeServiceReport(updated, fileLookup),
      };
    });

    if (!result) {
      return NextResponse.json({ error: 'Service report not found' }, { status: 404 });
    }

    await writeAuditLog({
      actorId: session.user.id,
      orgId: result.report.orgId,
      action:
        result.report.status === 'SUBMITTED'
          ? 'SERVICE_REPORT_SUBMITTED'
          : 'SERVICE_REPORT_UPDATED',
      entityType: 'ServiceReport',
      entityId: result.report.id,
      ip,
      before: { status: result.beforeStatus },
      after: {
        status: result.report.status,
        photoCount: result.report.photos.length,
      },
    });

    return NextResponse.json({ report: result.report });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    if (err instanceof Error && /Unsupported file format|exceeds maximum size/.test(err.message)) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error('[reports/:id PATCH] Failed:', err);
    return NextResponse.json({ error: 'Unable to update service report' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireStaff();
    if (!isAdminStaff(session.user.staffRole)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);

    const existing = await withTenantContext(tenantCtx, (tx) =>
      tx.serviceReport.findUnique({ where: { id }, select: { id: true, reportNo: true, orgId: true, status: true } })
    );
    if (!existing) {
      return NextResponse.json({ error: 'Service report not found' }, { status: 404 });
    }

    await withTenantContext(tenantCtx, (tx) => tx.serviceReport.delete({ where: { id } }));

    await writeAuditLog({
      actorId: session.user.id,
      orgId: existing.orgId,
      action: 'SERVICE_REPORT_DELETED',
      entityType: 'ServiceReport',
      entityId: id,
      ip,
      before: { reportNo: existing.reportNo, status: existing.status },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[reports/:id DELETE] Failed:', err);
    return NextResponse.json({ error: 'Unable to delete service report' }, { status: 500 });
  }
}
