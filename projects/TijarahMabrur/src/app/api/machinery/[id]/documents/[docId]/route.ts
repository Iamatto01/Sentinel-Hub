import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import { AuthError, isStaffRole, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { canAdminOrgRecord, getClientIp } from '@/lib/request-helpers';

export const dynamic = 'force-dynamic';

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string; docId: string }> }
) {
  try {
    const { id, docId } = await context.params;
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const ip = getClientIp(req);

    const existing = await withTenantContext(tenantCtx, (tx) =>
      tx.machineDocument.findFirst({
        where: { id: docId, machineId: id },
        select: { id: true, orgId: true, kind: true, title: true },
      })
    );

    if (!existing) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    if (!canAdminOrgRecord(session, existing.orgId)) {
      return NextResponse.json(
        { error: 'Only organisation or TMSB admins can delete documents' },
        { status: 403 }
      );
    }

    await withTenantContext(
      { isStaff: isStaffRole(session.user.staffRole), orgId: existing.orgId },
      (tx) => tx.machineDocument.delete({ where: { id: existing.id } })
    );

    await writeAuditLog({
      actorId: session.user.id,
      orgId: existing.orgId,
      action: 'MACHINE_DOCUMENT_DELETED',
      entityType: 'MachineDocument',
      entityId: existing.id,
      ip,
      before: { machineId: id, kind: existing.kind, title: existing.title },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[machinery/:id/documents/:docId DELETE] Failed:', err);
    return NextResponse.json({ error: 'Unable to delete document' }, { status: 500 });
  }
}
