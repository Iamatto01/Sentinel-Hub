import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { prisma } from '@/lib/db';
import { AuthError, requireStaff } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import {
  LEAD_STATUSES,
  updateLeadStatusSchema,
  type LeadStatusValue,
  type SerializedLead,
} from '@/lib/training-validation';

export const dynamic = 'force-dynamic';

function serializeLead(lead: {
  id: string;
  source: string;
  companyName: string | null;
  address: string | null;
  contactName: string;
  position: string | null;
  phone: string | null;
  email: string;
  message: string | null;
  status: string;
  createdAt: Date;
}): SerializedLead {
  return {
    id: lead.id,
    source: lead.source,
    companyName: lead.companyName,
    address: lead.address,
    contactName: lead.contactName,
    position: lead.position,
    phone: lead.phone,
    email: lead.email,
    message: lead.message,
    status: lead.status,
    createdAt: lead.createdAt.toISOString(),
  };
}

export async function GET(req: NextRequest) {
  try {
    await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);
    const statusParam = req.nextUrl.searchParams.get('status');
    const validStatus =
      statusParam && (LEAD_STATUSES as readonly string[]).includes(statusParam)
        ? (statusParam as LeadStatusValue)
        : undefined;

    const leads = await prisma.lead.findMany({
      where: validStatus ? { status: validStatus } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 250,
    });

    return NextResponse.json({
      leads: leads.map(serializeLead),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[admin/leads GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load leads' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);
    const ip = getClientIp(req);

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }

    const parsed = updateLeadStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid lead update' },
        { status: 400 }
      );
    }

    const existing = await prisma.lead.findUnique({
      where: { id: parsed.data.id },
      select: { id: true, status: true, email: true, contactName: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    const updated = await prisma.lead.update({
      where: { id: existing.id },
      data: { status: parsed.data.status },
    });

    await writeAuditLog({
      actorId: session.user.id,
      action: 'LEAD_STATUS_UPDATED',
      entityType: 'Lead',
      entityId: updated.id,
      ip,
      before: { status: existing.status },
      after: { status: updated.status },
    });

    return NextResponse.json({
      lead: serializeLead(updated),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[admin/leads PATCH] Failed:', err);
    return NextResponse.json({ error: 'Unable to update lead status' }, { status: 500 });
  }
}
