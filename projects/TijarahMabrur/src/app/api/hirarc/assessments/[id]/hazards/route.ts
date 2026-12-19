import { NextResponse, type NextRequest } from 'next/server';
import type { Prisma } from '@prisma/client';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import { computeRmn } from '@/lib/hafyx-library';
import { upsertHazardSchema } from '@/lib/hafyx-validation';
import { AuthError, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import {
  ASSESSMENT_INCLUDE,
  parseNaCategories,
  serializeAssessment,
  upsertActivitySwpSnapshot,
  verifyOwnerEligibleForOrg,
} from '@/app/api/hirarc/_service';

export const dynamic = 'force-dynamic';

async function handleUpsertHazard(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

    const parsed = upsertHazardSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid hazard assessment input' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const rmn = computeRmn(input.likelihood, input.severity);
    if (!rmn) {
      return NextResponse.json({ error: 'Invalid likelihood or severity score' }, { status: 400 });
    }
    const residualRmn =
      input.residualL && input.residualS ? computeRmn(input.residualL, input.residualS) : null;

    const result = await withTenantContext(tenantCtx, async (tx) => {
      const assessment = await tx.assessment.findUnique({
        where: { id },
        select: {
          id: true,
          orgId: true,
          status: true,
          lockedAt: true,
        },
      });

      if (!assessment) return null;
      if (assessment.status === 'APPROVED' || assessment.lockedAt !== null) {
        throw new AuthError('Approved assessment is locked and cannot be edited', 409);
      }

      const activity = await tx.assessmentActivity.findFirst({
        where: { id: input.activityId, assessmentId: assessment.id },
        select: { id: true, naCategories: true, swpDocuments: { select: { id: true } } },
      });

      if (!activity) {
        throw new AuthError('Activity not found in this assessment', 404);
      }

      // Clear N/A status for this category if a hazard is being recorded
      const naMap = parseNaCategories(activity.naCategories);
      if (naMap[input.category]) {
        delete naMap[input.category];
        await tx.assessmentActivity.update({
          where: { id: activity.id },
          data: { naCategories: naMap as unknown as Prisma.InputJsonValue },
        });
      }

      // Validate all control owners belong to this org or staff
      const validatedControls = [];
      for (const ctrl of input.controls) {
        const verifiedOwnerId = await verifyOwnerEligibleForOrg(tx, assessment.orgId, ctrl.ownerId);
        validatedControls.push({
          popLevel: ctrl.popLevel,
          description: ctrl.description,
          status: ctrl.status,
          ownerId: verifiedOwnerId,
          dueDate: ctrl.dueDate ?? null,
          completedAt: ctrl.status === 'COMPLETED' ? new Date() : null,
        });
      }

      const finalRemarks = input.popNA
        ? [input.remarks, `POP N/A: ${input.popNAReason}`].filter(Boolean).join(' | ')
        : (input.remarks ?? null);

      let hazardId = input.hazardId;
      if (hazardId) {
        const existingHazard = await tx.hazard.findFirst({
          where: { id: hazardId, activityId: activity.id },
          select: { id: true },
        });
        if (!existingHazard) {
          throw new AuthError('Hazard record not found for this activity', 404);
        }

        await tx.hazard.update({
          where: { id: hazardId },
          data: {
            category: input.category,
            hazardText: input.hazardText,
            eventText: input.eventText,
            consequenceText: input.consequenceText,
            existingControl: input.existingControl,
            table1Factors: input.table1Factors,
            supportNotes: input.supportNotes ?? null,
            likelihood: input.likelihood,
            severity: input.severity,
            rmn,
            residualL: input.residualL ?? null,
            residualS: input.residualS ?? null,
            residualRmn,
            remarks: finalRemarks,
          },
        });

        await tx.control.deleteMany({ where: { hazardId } });
      } else {
        const existingForCat = await tx.hazard.findFirst({
          where: { activityId: activity.id, category: input.category },
          select: { id: true },
        });

        if (existingForCat) {
          hazardId = existingForCat.id;
          await tx.hazard.update({
            where: { id: hazardId },
            data: {
              hazardText: input.hazardText,
              eventText: input.eventText,
              consequenceText: input.consequenceText,
              existingControl: input.existingControl,
              table1Factors: input.table1Factors,
              supportNotes: input.supportNotes ?? null,
              likelihood: input.likelihood,
              severity: input.severity,
              rmn,
              residualL: input.residualL ?? null,
              residualS: input.residualS ?? null,
              residualRmn,
              remarks: finalRemarks,
            },
          });
          await tx.control.deleteMany({ where: { hazardId } });
        } else {
          const createdHazard = await tx.hazard.create({
            data: {
              orgId: assessment.orgId,
              activityId: activity.id,
              category: input.category,
              hazardText: input.hazardText,
              eventText: input.eventText,
              consequenceText: input.consequenceText,
              existingControl: input.existingControl,
              table1Factors: input.table1Factors,
              supportNotes: input.supportNotes ?? null,
              likelihood: input.likelihood,
              severity: input.severity,
              rmn,
              residualL: input.residualL ?? null,
              residualS: input.residualS ?? null,
              residualRmn,
              remarks: finalRemarks,
            },
          });
          hazardId = createdHazard.id;
        }
      }

      if (validatedControls.length > 0) {
        await tx.control.createMany({
          data: validatedControls.map((c) => ({
            orgId: assessment.orgId,
            hazardId: hazardId!,
            popLevel: c.popLevel,
            description: c.description,
            status: c.status,
            ownerId: c.ownerId,
            dueDate: c.dueDate,
            completedAt: c.completedAt,
          })),
        });
      }

      if (input.saveSwpSnapshot || activity.swpDocuments.length > 0) {
        await upsertActivitySwpSnapshot(tx, assessment.id, activity.id);
      }

      const full = await tx.assessment.findUniqueOrThrow({
        where: { id: assessment.id },
        include: ASSESSMENT_INCLUDE,
      });

      return { full, hazardId };
    });

    if (!result) {
      return NextResponse.json({ error: 'HIRARC assessment not found' }, { status: 404 });
    }

    await writeAuditLog({
      actorId: session.user.id,
      orgId: result.full.orgId,
      action: input.hazardId ? 'HIRARC_HAZARD_UPDATED' : 'HIRARC_HAZARD_SAVED',
      entityType: 'Hazard',
      entityId: result.hazardId,
      ip,
      after: {
        assessmentId: result.full.id,
        activityId: input.activityId,
        category: input.category,
        rmn,
        residualRmn,
        controlsCount: input.controls.length,
      },
    });

    return NextResponse.json({
      assessment: serializeAssessment(result.full),
      hazardId: result.hazardId,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[hirarc/assessments/:id/hazards] Failed:', err);
    return NextResponse.json({ error: 'Unable to save hazard record' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return handleUpsertHazard(req, context);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return handleUpsertHazard(req, context);
}
