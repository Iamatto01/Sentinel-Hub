import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import type { ControlStatusValue, HazardCategoryValue, PopLevelValue } from '@/lib/hafyx-library';
import {
  updateActionControlSchema,
  type AssessmentStatusValue,
  type SerializedActionItem,
} from '@/lib/hafyx-validation';
import { AuthError, isStaffRole, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import { listAssignableUsersForOrg, verifyOwnerEligibleForOrg } from '@/app/api/hirarc/_service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const staff = isStaffRole(session.user.staffRole);
    const sp = req.nextUrl.searchParams;
    const statusFilter = sp.get('status')?.trim().toUpperCase() ?? '';
    const ownerFilter = sp.get('ownerId')?.trim() ?? '';
    const assessmentFilter = sp.get('assessmentId')?.trim() ?? '';
    const q = sp.get('q')?.trim().toLowerCase() ?? '';
    const orgFilter = staff ? sp.get('orgId')?.trim() || null : null;

    const { controls, assignableUsers } = await withTenantContext(tenantCtx, async (tx) => {
      const rows = await tx.control.findMany({
        where: {
          ...(orgFilter ? { orgId: orgFilter } : {}),
          ...(statusFilter && statusFilter !== 'ALL'
            ? { status: statusFilter as ControlStatusValue }
            : {}),
          ...(ownerFilter ? { ownerId: ownerFilter } : {}),
          ...(assessmentFilter ? { hazard: { activity: { assessmentId: assessmentFilter } } } : {}),
        },
        include: {
          owner: { select: { id: true, fullName: true, email: true } },
          hazard: {
            select: {
              id: true,
              category: true,
              hazardText: true,
              rmn: true,
              residualRmn: true,
              activity: {
                select: {
                  id: true,
                  name: true,
                  assessment: {
                    select: {
                      id: true,
                      referenceNo: true,
                      processName: true,
                      status: true,
                    },
                  },
                },
              },
            },
          },
        },
        orderBy: [{ dueDate: 'asc' }, { updatedAt: 'desc' }],
      });

      const users = await listAssignableUsersForOrg(tx, orgFilter ?? tenantCtx.orgId);
      return { controls: rows, assignableUsers: users };
    });

    const actions: SerializedActionItem[] = controls
      .map((c) => ({
        id: c.id,
        hazardId: c.hazardId,
        popLevel: c.popLevel as PopLevelValue,
        description: c.description,
        status: c.status as ControlStatusValue,
        ownerId: c.ownerId,
        ownerName: c.owner?.fullName ?? null,
        dueDate: c.dueDate ? c.dueDate.toISOString().slice(0, 10) : null,
        completedAt: c.completedAt ? c.completedAt.toISOString() : null,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
        assessmentId: c.hazard.activity.assessment.id,
        assessmentReferenceNo: c.hazard.activity.assessment.referenceNo,
        assessmentProcessName: c.hazard.activity.assessment.processName,
        assessmentStatus: c.hazard.activity.assessment.status as AssessmentStatusValue,
        activityId: c.hazard.activity.id,
        activityName: c.hazard.activity.name,
        hazardCategory: c.hazard.category as HazardCategoryValue,
        hazardText: c.hazard.hazardText,
        rmn: c.hazard.rmn,
        residualRmn: c.hazard.residualRmn,
      }))
      .filter((item) => {
        if (!q) return true;
        return [
          item.description,
          item.assessmentReferenceNo,
          item.assessmentProcessName,
          item.activityName,
          item.hazardText,
          item.ownerName ?? '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });

    return NextResponse.json({ actions, assignableUsers });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[hirarc/actions GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load action register' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

    const parsed = updateActionControlSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid action control update' },
        { status: 400 }
      );
    }

    const input = parsed.data;

    const result = await withTenantContext(tenantCtx, async (tx) => {
      const existing = await tx.control.findUnique({
        where: { id: input.controlId },
        include: {
          owner: { select: { id: true, fullName: true } },
          hazard: {
            select: {
              id: true,
              category: true,
              hazardText: true,
              rmn: true,
              residualRmn: true,
              activity: {
                select: {
                  id: true,
                  name: true,
                  assessment: {
                    select: { id: true, referenceNo: true, processName: true, status: true },
                  },
                },
              },
            },
          },
        },
      });

      if (!existing) return null;

      let nextOwnerId = existing.ownerId;
      if (input.ownerId !== undefined) {
        nextOwnerId = await verifyOwnerEligibleForOrg(tx, existing.orgId, input.ownerId);
      }

      const nextStatus = (input.status ?? existing.status) as ControlStatusValue;
      let nextCompletedAt = existing.completedAt;
      if (input.status !== undefined) {
        nextCompletedAt = input.status === 'COMPLETED' ? new Date() : null;
      }

      const updated = await tx.control.update({
        where: { id: existing.id },
        data: {
          status: nextStatus,
          ownerId: nextOwnerId,
          dueDate: input.dueDate !== undefined ? input.dueDate : existing.dueDate,
          description: input.description ?? existing.description,
          completedAt: nextCompletedAt,
        },
        include: {
          owner: { select: { id: true, fullName: true } },
        },
      });

      return { existing, updated };
    });

    if (!result) {
      return NextResponse.json({ error: 'Control action item not found' }, { status: 404 });
    }

    await writeAuditLog({
      actorId: session.user.id,
      orgId: result.existing.orgId,
      action: 'HIRARC_ACTION_UPDATED',
      entityType: 'Control',
      entityId: result.updated.id,
      ip,
      before: {
        status: result.existing.status,
        ownerId: result.existing.ownerId,
        dueDate: result.existing.dueDate,
      },
      after: {
        status: result.updated.status,
        ownerId: result.updated.ownerId,
        dueDate: result.updated.dueDate,
        completedAt: result.updated.completedAt,
      },
    });

    const c = result.updated;
    const h = result.existing.hazard;
    const actionItem: SerializedActionItem = {
      id: c.id,
      hazardId: c.hazardId,
      popLevel: c.popLevel as PopLevelValue,
      description: c.description,
      status: c.status as ControlStatusValue,
      ownerId: c.ownerId,
      ownerName: c.owner?.fullName ?? null,
      dueDate: c.dueDate ? c.dueDate.toISOString().slice(0, 10) : null,
      completedAt: c.completedAt ? c.completedAt.toISOString() : null,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
      assessmentId: h.activity.assessment.id,
      assessmentReferenceNo: h.activity.assessment.referenceNo,
      assessmentProcessName: h.activity.assessment.processName,
      assessmentStatus: h.activity.assessment.status as AssessmentStatusValue,
      activityId: h.activity.id,
      activityName: h.activity.name,
      hazardCategory: h.category as HazardCategoryValue,
      hazardText: h.hazardText,
      rmn: h.rmn,
      residualRmn: h.residualRmn,
    };

    return NextResponse.json({ action: actionItem });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[hirarc/actions PATCH] Failed:', err);
    return NextResponse.json({ error: 'Unable to update control action' }, { status: 500 });
  }
}
