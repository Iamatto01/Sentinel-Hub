import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import { updateAssessmentSchema } from '@/lib/hafyx-validation';
import { AuthError, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { canAdminOrgRecord, getClientIp } from '@/lib/request-helpers';
import { ASSESSMENT_INCLUDE, listAssignableUsersForOrg, serializeAssessment } from '@/app/api/hirarc/_service';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);

    const data = await withTenantContext(tenantCtx, async (tx) => {
      const assessment = await tx.assessment.findUnique({
        where: { id },
        include: ASSESSMENT_INCLUDE,
      });
      if (!assessment) return null;
      const assignableUsers = await listAssignableUsersForOrg(tx, assessment.orgId);
      return { assessment, assignableUsers };
    });

    if (!data) {
      return NextResponse.json({ error: 'HIRARC assessment not found' }, { status: 404 });
    }

    return NextResponse.json({
      assessment: serializeAssessment(data.assessment),
      assignableUsers: data.assignableUsers,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[hirarc/assessments/:id GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load HIRARC assessment' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

    const parsed = updateAssessmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid assessment update input' },
        { status: 400 }
      );
    }

    const input = parsed.data;

    const result = await withTenantContext(tenantCtx, async (tx) => {
      const existing = await tx.assessment.findUnique({
        where: { id },
        select: {
          id: true,
          orgId: true,
          status: true,
          lockedAt: true,
          industry: true,
          processName: true,
          department: true,
          location: true,
          revision: true,
        },
      });

      if (!existing) return null;
      if (existing.status === 'APPROVED' || existing.lockedAt !== null) {
        throw new AuthError('Approved assessment is locked and cannot be edited', 409);
      }

      const updated = await tx.assessment.update({
        where: { id: existing.id },
        data: {
          industry: input.industry,
          processName: input.processName,
          department: input.department,
          location: input.location,
          assessmentDate: input.assessmentDate,
          description: input.description,
          equipmentList: input.equipmentList,
          revision: input.revision,
        },
        include: ASSESSMENT_INCLUDE,
      });

      return { existing, updated };
    });

    if (!result) {
      return NextResponse.json({ error: 'HIRARC assessment not found' }, { status: 404 });
    }

    await writeAuditLog({
      actorId: session.user.id,
      orgId: result.updated.orgId,
      action: 'HIRARC_ASSESSMENT_UPDATED',
      entityType: 'Assessment',
      entityId: result.updated.id,
      ip,
      before: {
        industry: result.existing.industry,
        processName: result.existing.processName,
        location: result.existing.location,
        revision: result.existing.revision,
      },
      after: {
        industry: result.updated.industry,
        processName: result.updated.processName,
        location: result.updated.location,
        revision: result.updated.revision,
      },
    });

    return NextResponse.json({ assessment: serializeAssessment(result.updated) });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[hirarc/assessments/:id PATCH] Failed:', err);
    return NextResponse.json({ error: 'Unable to update HIRARC assessment' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);

    const existing = await withTenantContext(tenantCtx, async (tx) => {
      const found = await tx.assessment.findUnique({
        where: { id },
        select: { id: true, orgId: true, referenceNo: true, processName: true, status: true },
      });
      if (!found) return null;

      if (!canAdminOrgRecord(session, found.orgId)) {
        throw new AuthError('Only organisation administrators or staff admins can delete assessments', 403);
      }

      await tx.assessment.delete({ where: { id: found.id } });
      return found;
    });

    if (!existing) {
      return NextResponse.json({ error: 'HIRARC assessment not found' }, { status: 404 });
    }

    await writeAuditLog({
      actorId: session.user.id,
      orgId: existing.orgId,
      action: 'HIRARC_ASSESSMENT_DELETED',
      entityType: 'Assessment',
      entityId: existing.id,
      ip,
      before: {
        referenceNo: existing.referenceNo,
        processName: existing.processName,
        status: existing.status,
      },
    });

    return NextResponse.json({ deleted: true, id: existing.id });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[hirarc/assessments/:id DELETE] Failed:', err);
    return NextResponse.json({ error: 'Unable to delete HIRARC assessment' }, { status: 500 });
  }
}
