import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import { isAdminStaff, JOB_INCLUDE, serializeJob } from '@/lib/field-service-server';
import { updateJobSchema } from '@/lib/field-service-validation';
import { AuthError, requireAuth, requireStaff, resolveTenantContext } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);

    const job = await withTenantContext(tenantCtx, (tx) =>
      tx.job.findUnique({
        where: { id },
        include: JOB_INCLUDE,
      })
    );

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    if (session.user.staffRole === 'TECHNICIAN' && job.technicianId !== session.user.id) {
      return NextResponse.json({ error: 'You are not assigned to this job' }, { status: 403 });
    }

    return NextResponse.json({ job: serializeJob(job) });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[jobs/:id GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load job' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN', 'TECHNICIAN']);
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);

    const body = (await req.json().catch(() => null)) as unknown;
    const parsed = updateJobSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid job update input' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const admin = isAdminStaff(session.user.staffRole);

    const result = await withTenantContext(tenantCtx, async (tx) => {
      const existing = await tx.job.findUnique({
        where: { id },
        select: {
          id: true,
          orgId: true,
          jobNo: true,
          status: true,
          scheduledAt: true,
          technicianId: true,
          notes: true,
        },
      });
      if (!existing) return null;

      if (!admin) {
        if (existing.technicianId !== session.user.id) {
          throw new AuthError('Only assigned technicians or admins can update this job', 403);
        }
        if (
          input.scheduledAt !== undefined ||
          input.technicianId !== undefined ||
          input.machineIds !== undefined
        ) {
          throw new AuthError('Only admins can reschedule or reassign jobs', 403);
        }
      }

      if (admin && input.technicianId) {
        const tech = await tx.user.findUnique({
          where: { id: input.technicianId },
          select: { id: true, staffRole: true, isActive: true },
        });
        if (!tech || !tech.isActive || tech.staffRole === 'NONE') {
          throw new AuthError('Selected technician must be an active staff account', 400);
        }
      }

      let machinesUpdate: { set: Array<{ id: string }> } | undefined;
      if (admin && input.machineIds) {
        const uniqueMachineIds = Array.from(new Set(input.machineIds));
        const validMachines = await tx.machine.findMany({
          where: { id: { in: uniqueMachineIds }, orgId: existing.orgId },
          select: { id: true },
        });
        if (validMachines.length !== uniqueMachineIds.length) {
          throw new AuthError('One or more machines do not belong to this job organisation', 400);
        }
        machinesUpdate = { set: uniqueMachineIds.map((mId) => ({ id: mId })) };
      }

      const updated = await tx.job.update({
        where: { id: existing.id },
        data: {
          status: input.status,
          scheduledAt: admin ? input.scheduledAt : undefined,
          technicianId: admin ? input.technicianId : undefined,
          notes: input.notes,
          machines: machinesUpdate,
        },
        include: JOB_INCLUDE,
      });

      return { existing, updated };
    });

    if (!result) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    await writeAuditLog({
      actorId: session.user.id,
      orgId: result.existing.orgId,
      action: 'JOB_UPDATED',
      entityType: 'Job',
      entityId: result.updated.id,
      ip,
      before: {
        status: result.existing.status,
        technicianId: result.existing.technicianId,
        scheduledAt: result.existing.scheduledAt,
      },
      after: {
        status: result.updated.status,
        technicianId: result.updated.technicianId,
        scheduledAt: result.updated.scheduledAt,
      },
    });

    return NextResponse.json({ job: serializeJob(result.updated) });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[jobs/:id PATCH] Failed:', err);
    return NextResponse.json({ error: 'Unable to update job' }, { status: 500 });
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
      tx.job.findUnique({ where: { id }, select: { id: true, jobNo: true, status: true } })
    );
    if (!existing) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    await withTenantContext(tenantCtx, (tx) => tx.job.delete({ where: { id } }));

    await writeAuditLog({
      actorId: session.user.id,
      action: 'JOB_DELETED',
      entityType: 'Job',
      entityId: id,
      ip,
      before: existing,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[jobs/:id DELETE] Failed:', err);
    return NextResponse.json({ error: 'Unable to delete job' }, { status: 500 });
  }
}
