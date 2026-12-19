import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import {
  createAssessmentSchema,
  loadDemoSchema,
  type AssessmentStatusValue,
} from '@/lib/hafyx-validation';
import { AuthError, isStaffRole, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import {
  ASSESSMENT_INCLUDE,
  generateUniqueReferenceNo,
  listAssignableUsersForOrg,
  resolveHirarcWriteOrgId,
  seedDemoAssessmentInTx,
  serializeAssessment,
} from '@/app/api/hirarc/_service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const staff = isStaffRole(session.user.staffRole);
    const sp = req.nextUrl.searchParams;
    const q = sp.get('q')?.trim().toLowerCase() ?? '';
    const statusFilter = sp.get('status')?.trim().toUpperCase() ?? '';
    const orgFilter = staff ? sp.get('orgId')?.trim() || null : null;

    const { assessments, assignableUsers } = await withTenantContext(tenantCtx, async (tx) => {
      const rows = await tx.assessment.findMany({
        where: {
          ...(orgFilter ? { orgId: orgFilter } : {}),
          ...(statusFilter && statusFilter !== 'ALL'
            ? { status: statusFilter as AssessmentStatusValue }
            : {}),
        },
        include: ASSESSMENT_INCLUDE,
        orderBy: { updatedAt: 'desc' },
      });

      const users = await listAssignableUsersForOrg(tx, orgFilter ?? tenantCtx.orgId);
      return { assessments: rows, assignableUsers: users };
    });

    const serialized = assessments.map(serializeAssessment).filter((item) => {
      if (!q) return true;
      const haystack = [
        item.referenceNo,
        item.processName,
        item.industry,
        item.department ?? '',
        item.location ?? '',
        item.organisationName,
        item.assessorName ?? '',
        ...item.activities.map((act) => act.name),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    return NextResponse.json({ assessments: serialized, assignableUsers });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[hirarc/assessments GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load HIRARC assessments' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const ip = getClientIp(req);
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const staff = isStaffRole(session.user.staffRole);

    if (body && body.loadDemo === true) {
      const parsedDemo = loadDemoSchema.safeParse(body);
      if (!parsedDemo.success) {
        return NextResponse.json(
          { error: parsedDemo.error.issues[0]?.message || 'Invalid demo request' },
          { status: 400 }
        );
      }

      const targetOrgId = resolveHirarcWriteOrgId(session, parsedDemo.data.orgId);
      const created = await withTenantContext({ isStaff: staff, orgId: targetOrgId }, (tx) =>
        seedDemoAssessmentInTx(tx, targetOrgId, session.user.id)
      );

      await writeAuditLog({
        actorId: session.user.id,
        orgId: targetOrgId,
        action: 'HIRARC_DEMO_LOADED',
        entityType: 'Assessment',
        entityId: created.id,
        ip,
        after: {
          referenceNo: created.referenceNo,
          processName: created.processName,
        },
      });

      return NextResponse.json({ assessment: serializeAssessment(created) }, { status: 201 });
    }

    const parsed = createAssessmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid assessment input' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const targetOrgId = resolveHirarcWriteOrgId(session, input.orgId);

    const created = await withTenantContext({ isStaff: staff, orgId: targetOrgId }, async (tx) => {
      const refNo = input.referenceNo
        ? await (async () => {
            const dup = await tx.assessment.findUnique({
              where: { referenceNo: input.referenceNo },
              select: { id: true },
            });
            if (dup) {
              throw new AuthError(`Reference number "${input.referenceNo}" already exists`, 409);
            }
            return input.referenceNo!;
          })()
        : await generateUniqueReferenceNo(tx);

      const assessment = await tx.assessment.create({
        data: {
          orgId: targetOrgId,
          referenceNo: refNo,
          revision: 0,
          status: 'DRAFT',
          industry: input.industry,
          processName: input.processName,
          department: input.department ?? null,
          location: input.location,
          assessmentDate: input.assessmentDate ?? new Date(),
          description: input.description ?? null,
          equipmentList: input.equipmentList,
          assessorId: session.user.id,
        },
      });

      const activitiesInput =
        input.activities && input.activities.length > 0
          ? input.activities
          : [{ name: input.processName, equipment: input.equipmentList }];

      for (let i = 0; i < activitiesInput.length; i += 1) {
        const act = activitiesInput[i];
        await tx.assessmentActivity.create({
          data: {
            orgId: targetOrgId,
            assessmentId: assessment.id,
            seq: i + 1,
            name: act.name,
            description: act.description ?? null,
            equipment: act.equipment ?? input.equipmentList,
            naCategories: {},
          },
        });
      }

      return tx.assessment.findUniqueOrThrow({
        where: { id: assessment.id },
        include: ASSESSMENT_INCLUDE,
      });
    });

    await writeAuditLog({
      actorId: session.user.id,
      orgId: targetOrgId,
      action: 'HIRARC_ASSESSMENT_CREATED',
      entityType: 'Assessment',
      entityId: created.id,
      ip,
      after: {
        referenceNo: created.referenceNo,
        industry: created.industry,
        processName: created.processName,
      },
    });

    return NextResponse.json({ assessment: serializeAssessment(created) }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[hirarc/assessments POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to create HIRARC assessment' }, { status: 500 });
  }
}
