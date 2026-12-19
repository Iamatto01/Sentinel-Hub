import { NextResponse, type NextRequest } from 'next/server';
import type { Prisma } from '@prisma/client';
import { writeAuditLog } from '@/lib/audit';
import { prisma } from '@/lib/db';
import {
  DEFAULT_DASHBOARD_WIDGETS,
  parseStoredLayout,
  portalLayoutSchema,
} from '@/lib/portal-layout';
import { AuthError, requireAuth, requireStaff } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';

export const dynamic = 'force-dynamic';

const DASHBOARD_SLUG = 'dashboard';

export async function GET() {
  try {
    await requireAuth();
    const row = await prisma.portalLayout.findUnique({
      where: { slug: DASHBOARD_SLUG },
    });

    return NextResponse.json({
      widgets: parseStoredLayout(row?.layoutJson),
      isCustom: Boolean(row),
      updatedAt: row?.updatedAt?.toISOString() ?? null,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[portal/layout GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load portal layout' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);
    const ip = getClientIp(req);

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const parsed = portalLayoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid layout configuration' },
        { status: 400 }
      );
    }

    const payload = { widgets: parsed.data.widgets };
    const saved = await prisma.portalLayout.upsert({
      where: { slug: DASHBOARD_SLUG },
      create: {
        slug: DASHBOARD_SLUG,
        layoutJson: payload as unknown as Prisma.InputJsonValue,
        updatedById: session.user.id,
      },
      update: {
        layoutJson: payload as unknown as Prisma.InputJsonValue,
        updatedById: session.user.id,
      },
    });

    await writeAuditLog({
      actorId: session.user.id,
      action: 'PORTAL_LAYOUT_UPDATED',
      entityType: 'PortalLayout',
      entityId: DASHBOARD_SLUG,
      ip,
      after: { widgetCount: parsed.data.widgets.length },
    });

    return NextResponse.json({
      ok: true,
      widgets: parsed.data.widgets,
      updatedAt: saved.updatedAt.toISOString(),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[portal/layout PUT] Failed:', err);
    return NextResponse.json({ error: 'Unable to save portal layout' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);
    const ip = getClientIp(req);

    await prisma.portalLayout.deleteMany({
      where: { slug: DASHBOARD_SLUG },
    });

    await writeAuditLog({
      actorId: session.user.id,
      action: 'PORTAL_LAYOUT_RESET',
      entityType: 'PortalLayout',
      entityId: DASHBOARD_SLUG,
      ip,
    });

    return NextResponse.json({
      ok: true,
      widgets: DEFAULT_DASHBOARD_WIDGETS,
      updatedAt: null,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[portal/layout DELETE] Failed:', err);
    return NextResponse.json({ error: 'Unable to reset portal layout' }, { status: 500 });
  }
}
