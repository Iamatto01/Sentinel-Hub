import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { prisma } from '@/lib/db';
import { AuthError, requireStaff } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';

export const dynamic = 'force-dynamic';

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireStaff();
    const ip = getClientIp(req);

    const existing = await prisma.lead.findUnique({
      where: { id },
      select: { id: true, contactName: true, email: true, status: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    await prisma.lead.delete({ where: { id } });

    await writeAuditLog({
      actorId: session.user.id,
      action: 'LEAD_DELETED',
      entityType: 'Lead',
      entityId: id,
      ip,
      before: existing,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[admin/leads/:id DELETE] Failed:', err);
    return NextResponse.json({ error: 'Unable to delete lead' }, { status: 500 });
  }
}
