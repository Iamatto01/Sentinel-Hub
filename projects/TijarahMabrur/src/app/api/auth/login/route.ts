import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import {
  checkRateLimit,
  createSession,
  LOCKOUT_MS,
  MAX_FAILED_LOGIN_ATTEMPTS,
  setSessionCookie,
  verifyPassword,
} from '@/lib/auth';
import { writeAuditLog } from '@/lib/audit';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(256),
});

// Precomputed dummy argon2id hash so nonexistent accounts spend comparable CPU time
const DUMMY_HASH =
  '$argon2id$v=19$m=19456,t=2,p=1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const userAgent = req.headers.get('user-agent') || null;

  const rate = checkRateLimit(`login:${ip}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many login attempts. Please wait a minute and try again.' },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid credentials format' },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      memberships: {
        include: {
          organisation: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!user || !user.isActive) {
    await verifyPassword(DUMMY_HASH, parsed.data.password);
    await writeAuditLog({
      action: 'LOGIN_FAILED',
      entityType: 'User',
      ip,
      after: { email, reason: 'unknown_or_inactive' },
    });
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    await writeAuditLog({
      actorId: user.id,
      action: 'LOGIN_LOCKED',
      entityType: 'User',
      entityId: user.id,
      ip,
    });
    return NextResponse.json(
      { error: 'Account temporarily locked due to failed attempts. Try again in 15 minutes.' },
      { status: 423 }
    );
  }

  const passwordValid = await verifyPassword(user.passwordHash, parsed.data.password);
  if (!passwordValid) {
    const nextAttempts = user.failedLoginAttempts + 1;
    const shouldLock = nextAttempts >= MAX_FAILED_LOGIN_ATTEMPTS;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: nextAttempts,
        lockedUntil: shouldLock ? new Date(Date.now() + LOCKOUT_MS) : null,
      },
    });
    await writeAuditLog({
      actorId: user.id,
      action: 'LOGIN_FAILED',
      entityType: 'User',
      entityId: user.id,
      ip,
      after: { attempts: nextAttempts, locked: shouldLock },
    });
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }

  const activeOrgId = user.memberships[0]?.orgId ?? null;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
    },
  });

  const session = await createSession({
    userId: user.id,
    activeOrgId,
    ipAddress: ip,
    userAgent,
  });

  await setSessionCookie(session.token, session.expiresAt);

  await writeAuditLog({
    actorId: user.id,
    orgId: activeOrgId,
    action: 'LOGIN_SUCCESS',
    entityType: 'Session',
    entityId: session.sessionId,
    ip,
  });

  return NextResponse.json({
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      staffRole: user.staffRole,
      memberships: user.memberships.map((m) => ({
        orgId: m.orgId,
        orgName: m.organisation.name,
        role: m.role,
      })),
    },
  });
}
