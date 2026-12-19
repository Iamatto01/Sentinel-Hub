import { NextResponse, type NextRequest } from 'next/server';
import type { Prisma } from '@prisma/client';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import { activityMutationSchema } from '@/lib/hafyx-validation';
import { AuthError, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import { ASSESSMENT_INCLUDE, parseNaCategories, serializeAssessment } from '@/app/api/hirarc/_service';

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
    const rawBody = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const normalizedBody = rawBody.action ? rawBody : { action: 'ADD_ACTIVITY', ...rawBody };

    const parsed = activityMutationSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid activity input' },
        { status: 400 }
      );
    }

    const input = parsed.data;

    const result = await withTenantContext(tenantCtx, async (tx) => {
      const assessment = await tx.assessment.findUnique({
        where: { id },
        select: {
          id: true,
          orgId: true,
          status: true,
          lockedAt: true,
          equipmentList: true,
          activities: { select: { id: true, seq: true, naCategories: true } },
        },
      });

      if (!assessment) return null;
      if (assessment.status === 'APPROVED' || assessment.lockedAt !== null) {
        throw new AuthError('Approved assessment is locked and cannot be modified', 409);
      }

      if (input.action === 'ADD_ACTIVITY') {
        const nextSeq =
          assessment.activities.reduce((max, item) => Math.max(max, item.seq), 0) + 1;
        const createdAct = await tx.assessmentActivity.create({
          data: {
            orgId: assessment.orgId,
            assessmentId: assessment.id,
            seq: nextSeq,
            name: input.name,
            description: input.description ?? null,
            equipment: input.equipment ?? assessment.equipmentList,
            naCategories: {},
          },
        });

        const full = await tx.assessment.findUniqueOrThrow({
          where: { id: assessment.id },
          include: ASSESSMENT_INCLUDE,
        });

        return {
          full,
          auditAction: 'HIRARC_ACTIVITY_CREATED',
          entityId: createdAct.id,
          after: { name: createdAct.name, seq: createdAct.seq },
        };
      }

      const targetActivity = assessment.activities.find((a) => a.id === input.activityId);
      if (!targetActivity) {
        throw new AuthError('Activity not found in this assessment', 404);
      }

      if (input.action === 'MARK_CATEGORY_NA') {
        const currentNa = parseNaCategories(targetActivity.naCategories);
        currentNa[input.category] = {
          reason: input.reason,
          markedAt: new Date().toISOString(),
        };

        await tx.assessmentActivity.update({
          where: { id: targetActivity.id },
          data: {
            naCategories: currentNa as unknown as Prisma.InputJsonValue,
          },
        });

        const full = await tx.assessment.findUniqueOrThrow({
          where: { id: assessment.id },
          include: ASSESSMENT_INCLUDE,
        });

        return {
          full,
          auditAction: 'HIRARC_CATEGORY_MARKED_NA',
          entityId: targetActivity.id,
          after: { category: input.category, reason: input.reason },
        };
      }

      if (input.action === 'CLEAR_CATEGORY_NA') {
        const currentNa = parseNaCategories(targetActivity.naCategories);
        delete currentNa[input.category];

        await tx.assessmentActivity.update({
          where: { id: targetActivity.id },
          data: {
            naCategories: currentNa as unknown as Prisma.InputJsonValue,
          },
        });

        const full = await tx.assessment.findUniqueOrThrow({
          where: { id: assessment.id },
          include: ASSESSMENT_INCLUDE,
        });

        return {
          full,
          auditAction: 'HIRARC_CATEGORY_CLEARED_NA',
          entityId: targetActivity.id,
          after: { category: input.category },
        };
      }

      // DELETE_ACTIVITY
      await tx.assessmentActivity.delete({ where: { id: targetActivity.id } });
      const full = await tx.assessment.findUniqueOrThrow({
        where: { id: assessment.id },
        include: ASSESSMENT_INCLUDE,
      });
      return {
        full,
        auditAction: 'HIRARC_ACTIVITY_DELETED',
        entityId: targetActivity.id,
        after: { deletedActivityId: targetActivity.id },
      };
    });

    if (!result) {
      return NextResponse.json({ error: 'HIRARC assessment not found' }, { status: 404 });
    }

    await writeAuditLog({
      actorId: session.user.id,
      orgId: result.full.orgId,
      action: result.auditAction,
      entityType: 'AssessmentActivity',
      entityId: result.entityId,
      ip,
      after: result.after,
    });

    return NextResponse.json({
      assessment: serializeAssessment(result.full),
      activityId: result.entityId,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[hirarc/assessments/:id/activities POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to update assessment activity' }, { status: 500 });
  }
}
