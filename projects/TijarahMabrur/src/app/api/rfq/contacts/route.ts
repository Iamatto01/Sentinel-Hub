import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { prisma } from '@/lib/db';
import { AuthError, requireStaff } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import { createContactSchema } from '@/lib/v5-rfq';
import { serializeContact } from '@/lib/v5-rfq-server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireStaff();
    const rows = await prisma.clientContact.findMany({
      orderBy: [{ companyName: 'asc' }, { name: 'asc' }],
    });
    return NextResponse.json({ contacts: rows.map(serializeContact) });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to load contacts database' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireStaff();
    const ip = getClientIp(req);

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const parsed = createContactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid contact fields' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.clientContact.create({
      data: {
        name: d.name || null,
        mobileNumber: d.mobileNumber || null,
        email: d.email || null,
        companyName: d.companyName,
        location: d.location || null,
        state: d.state || null,
        mapLink: d.mapLink || null,
      },
    });

    await writeAuditLog({
      actorId: session.user.id,
      action: 'CONTACT_CREATED',
      entityType: 'ClientContact',
      entityId: created.id,
      ip,
      after: { companyName: created.companyName, name: created.name },
    });

    return NextResponse.json({ contact: serializeContact(created) }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to add contact' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);
    const ip = getClientIp(req);
    const id = req.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing contact id' }, { status: 400 });
    }

    const existing = await prisma.clientContact.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
    }

    await prisma.clientContact.delete({ where: { id } });

    await writeAuditLog({
      actorId: session.user.id,
      action: 'CONTACT_DELETED',
      entityType: 'ClientContact',
      entityId: id,
      ip,
      before: { companyName: existing.companyName, name: existing.name },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to delete contact' }, { status: 500 });
  }
}
