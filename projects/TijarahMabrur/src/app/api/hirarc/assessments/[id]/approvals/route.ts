import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import {
  approvalActionSchema,
  evaluateApprovalTransition,
  type AssessmentStatusValue,
} from '@/lib/hafyx-validation';
import { AuthError, isStaffRole, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { canAdminOrgRecord, getClientIp } from '@/lib/request-helpers';
import { ASSESSMENT_INCLUDE, serializeAssessment } from '@/app/api/hirarc/_service';

export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

    const parsed = approvalActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid approval action input' },
        { status: 400 }
      );
    }

    const { stage, decision, comment } = parsed.data;

    const result = await withTenantContext(tenantCtx, async (tx) => {
      const existing = await tx.assessment.findUnique({
        where: { id },
        select: { id: true, orgId: true, status: true, lockedAt: true, referenceNo: true },
      });
      if (!existing) return null;

      if (
        (stage === 'REVIEWER' || stage === 'APPROVER') &&
        !isStaffRole(session.user.staffRole) &&
        !canAdminOrgRecord(session, existing.orgId)
      ) {
        throw new AuthError(
          'Reviewer and Approver decisions require Organisation Admin or TMSB Staff permissions',
          403
        );
      }

      const transition = evaluateApprovalTransition(
        existing.status as AssessmentStatusValue,
        stage,
        decision,
        comment
      );

      if (!transition.valid || !transition.nextStatus) {
        throw new AuthError(transition.error || 'Invalid approval transition', 409);
      }

      await tx.approvalStep.create({
        data: {
          orgId: existing.orgId,
          assessmentId: existing.id,
          stage,
          decision,
          actorId: session.user.id,
          comment: comment ?? null,
        },
      });

      const updated = await tx.assessment.update({
        where: { id: existing.id },
        data: {
          status: transition.nextStatus,
          lockedAt: transition.shouldLock ? new Date() : null,
        },
        include: ASSESSMENT_INCLUDE,
      });

      return { previousStatus: existing.status, updated };
    });

    if (!result) {
      return NextResponse.json({ error: 'HIRARC assessment not found' }, { status: 404 });
    }

    await writeAuditLog({
      actorId: session.user.id,
      orgId: result.updated.orgId,
      action: `HIRARC_APPROVAL_${stage}_${decision}`,
      entityType: 'Assessment',
      entityId: result.updated.id,
      ip,
      before: { status: result.previousStatus },
      after: {
        status: result.updated.status,
        lockedAt: result.updated.lockedAt,
        comment: comment ?? null,
      },
    });

    return NextResponse.json({ assessment: serializeAssessment(result.updated) });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[hirarc/assessments/:id/approvals POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to record approval decision' }, { status: 500 });
  }
}
