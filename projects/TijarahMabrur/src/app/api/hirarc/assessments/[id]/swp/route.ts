import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import { swpSnapshotSchema } from '@/lib/hafyx-validation';
import { AuthError, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import {
  ASSESSMENT_INCLUDE,
  serializeAssessment,
  upsertActivitySwpSnapshot,
} from '@/app/api/hirarc/_service';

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

    const parsed = swpSnapshotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid SWP request' },
        { status: 400 }
      );
    }

    const result = await withTenantContext(tenantCtx, async (tx) => {
      const assessment = await tx.assessment.findUnique({
        where: { id },
        select: { id: true, orgId: true },
      });
      if (!assessment) return null;

      const swpDocument = await upsertActivitySwpSnapshot(tx, assessment.id, parsed.data.activityId);
      if (!swpDocument) {
        throw new AuthError('Activity not found in this assessment', 404);
      }

      const full = await tx.assessment.findUniqueOrThrow({
        where: { id: assessment.id },
        include: ASSESSMENT_INCLUDE,
      });

      return { full, swpDocument };
    });

    if (!result) {
      return NextResponse.json({ error: 'HIRARC assessment not found' }, { status: 404 });
    }

    await writeAuditLog({
      actorId: session.user.id,
      orgId: result.full.orgId,
      action: 'HIRARC_SWP_GENERATED',
      entityType: 'SwpDocument',
      entityId: result.swpDocument.id,
      ip,
      after: {
        assessmentId: result.full.id,
        activityId: result.swpDocument.activityId,
        isFinal: result.swpDocument.isFinal,
      },
    });

    return NextResponse.json({
      assessment: serializeAssessment(result.full),
      swpDocument: result.swpDocument,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[hirarc/assessments/:id/swp POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to generate SWP snapshot' }, { status: 500 });
  }
}
