import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { AuthError, requireStaff } from '@/lib/rbac';
import type { SerializedAuditLog } from '@/lib/training-validation';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);

    const sp = req.nextUrl.searchParams;
    const rawLimit = Number.parseInt(sp.get('limit') || '100', 10);
    const limit = Number.isFinite(rawLimit) ? Math.min(200, Math.max(1, rawLimit)) : 100;
    const actionFilter = sp.get('action')?.trim() || undefined;
    const entityTypeFilter = sp.get('entityType')?.trim() || undefined;

    const logs = await prisma.auditLog.findMany({
      where: {
        ...(actionFilter ? { action: { contains: actionFilter, mode: 'insensitive' } } : {}),
        ...(entityTypeFilter
          ? { entityType: { contains: entityTypeFilter, mode: 'insensitive' } }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        actor: {
          select: {
            id: true,
            email: true,
            fullName: true,
            staffRole: true,
          },
        },
        organisation: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const serialized: SerializedAuditLog[] = logs.map((l) => ({
      id: l.id,
      action: l.action,
      entityType: l.entityType,
      entityId: l.entityId,
      ipAddress: l.ipAddress,
      beforeJson: l.beforeJson,
      afterJson: l.afterJson,
      createdAt: l.createdAt.toISOString(),
      actor: l.actor,
      organisation: l.organisation,
    }));

    return NextResponse.json({ logs: serialized });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[admin/audit GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load audit log' }, { status: 500 });
  }
}
