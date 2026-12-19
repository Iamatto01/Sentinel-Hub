import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { checkRateLimit } from '@/lib/auth-crypto';
import { writeAuditLog } from '@/lib/audit';
import { getClientIp } from '@/lib/request-helpers';
import { createLeadSchema } from '@/components/public/lead-validation';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rateKey = `leads:${ip ?? 'unknown'}`;
  const rate = checkRateLimit(rateKey, 10, 60_000);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many inquiries submitted. Please wait a minute and try again.' },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  const parsed = createLeadSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message || 'Please check your form entries and try again.',
        field: firstIssue?.path?.[0] ?? null,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  try {
    const lead = await prisma.lead.create({
      data: {
        source: data.source,
        companyName: data.companyName ?? null,
        address: data.address ?? null,
        contactName: data.contactName,
        position: data.position ?? null,
        phone: data.phone ?? null,
        email: data.email,
        message: data.message ?? null,
        status: 'NEW',
      },
      select: {
        id: true,
        source: true,
        status: true,
        createdAt: true,
      },
    });

    await writeAuditLog({
      action: 'LEAD_CREATED',
      entityType: 'Lead',
      entityId: lead.id,
      ip,
      after: {
        source: lead.source,
        companyName: data.companyName ?? null,
        contactName: data.contactName,
        email: data.email,
      },
    });

    return NextResponse.json({ ok: true, id: lead.id, lead }, { status: 201 });
  } catch (err) {
    console.error('[leads] Failed to create lead:', err);
    return NextResponse.json(
      { error: 'Unable to submit your inquiry right now. Please try again later.' },
      { status: 500 }
    );
  }
}
