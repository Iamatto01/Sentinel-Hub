import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { writeAuditLog } from '@/lib/audit';
import {
  checkRateLimit,
  createSession,
  hashPassword,
  setSessionCookie,
} from '@/lib/auth';
import { prisma, withTenantContext } from '@/lib/db';
import { getClientIp } from '@/lib/request-helpers';

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Enter a valid email address').max(254),
  password: z.string().min(8, 'Password must be at least 8 characters').max(256),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const userAgent = req.headers.get('user-agent') || null;

  const rate = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many registration attempts. Please wait a minute and try again.' },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid registration details' },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json(
      { error: 'An account with this email address already exists.' },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const { user, orgId } = await withTenantContext({ isStaff: true, orgId: null }, async (tx) => {
    const createdOrg = await tx.organisation.create({
      data: {
        name: `${parsed.data.fullName}'s Organisation`,
        contractStatus: 'ACTIVE',
        sites: {
          create: { name: 'Main Site' },
        },
      },
      select: { id: true },
    });

    const createdUser = await tx.user.create({
      data: {
        email,
        fullName: parsed.data.fullName,
        passwordHash,
        staffRole: 'NONE',
        isActive: true,
        lastLoginAt: new Date(),
        memberships: {
          create: {
            orgId: createdOrg.id,
            role: 'CLIENT_ADMIN',
          },
        },
      },
      select: { id: true, email: true, fullName: true },
    });

    return { user: createdUser, orgId: createdOrg.id };
  });

  const session = await createSession({
    userId: user.id,
    activeOrgId: orgId,
    ipAddress: ip,
    userAgent,
  });
  await setSessionCookie(session.token, session.expiresAt);

  await writeAuditLog({
    actorId: user.id,
    orgId,
    action: 'USER_REGISTERED',
    entityType: 'User',
    entityId: user.id,
    ip,
    after: { email: user.email, fullName: user.fullName, method: 'email_password' },
  });

  return NextResponse.json({ user }, { status: 201 });
}
