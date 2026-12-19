import { cookies } from 'next/headers';
import type { ClientRole, StaffRole } from '@prisma/client';
import { prisma, withTenantContext } from './db';
import {
  generateSessionToken,
  hashSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_IDLE_MS,
} from './auth-crypto';

export * from './auth-crypto';

export interface AuthenticatedMembership {
  orgId: string;
  orgName: string;
  role: ClientRole;
}

export interface AuthenticatedSession {
  sessionId: string;
  activeOrgId: string | null;
  expiresAt: Date;
  user: {
    id: string;
    email: string;
    fullName: string;
    staffRole: StaffRole;
    memberships: AuthenticatedMembership[];
  };
}

export function isSecureCookieEnabled(): boolean {
  return process.env.SECURE_COOKIES === 'true';
}

export async function createSession(params: {
  userId: string;
  activeOrgId: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<{ token: string; expiresAt: Date; sessionId: string }> {
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + SESSION_IDLE_MS);

  const session = await prisma.session.create({
    data: {
      userId: params.userId,
      tokenHash,
      activeOrgId: params.activeOrgId,
      ipAddress: params.ipAddress ?? null,
      userAgent: params.userAgent ? params.userAgent.slice(0, 500) : null,
      expiresAt,
    },
  });

  return { token, expiresAt, sessionId: session.id };
}

export async function setSessionCookie(token: string, expiresAt: Date): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookieEnabled(),
    path: '/',
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookieEnabled(),
    path: '/',
    maxAge: 0,
  });
}

export async function getSessionFromCookie(): Promise<AuthenticatedSession | null> {
  const store = await cookies();
  const rawToken = store.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();

  const row = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          memberships: {
            include: {
              organisation: {
                select: { id: true, name: true },
              },
            },
          },
        },
      },
    },
  });

  if (!row || row.revokedAt || row.expiresAt <= now || !row.user.isActive) {
    return null;
  }

  // Slide idle expiry forward at most once every 5 minutes
  const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
  if (row.lastSeenAt.getTime() < fiveMinutesAgo) {
    const nextExpiry = new Date(Date.now() + SESSION_IDLE_MS);
    await prisma.session
      .update({
        where: { id: row.id },
        data: { lastSeenAt: now, expiresAt: nextExpiry },
      })
      .catch(() => undefined);
  }

  let activeOrgId = row.activeOrgId;
  let memberships = row.user.memberships.map((m) => ({
    orgId: m.orgId,
    orgName: m.organisation.name,
    role: m.role,
  }));

  if (row.user.staffRole === 'NONE' && memberships.length === 0) {
    const org = await withTenantContext({ isStaff: true, orgId: null }, (tx) =>
      tx.organisation.create({
        data: {
          name: `${row.user.fullName}'s Organisation`,
          contractStatus: 'ACTIVE',
          sites: { create: { name: 'Main Site' } },
          memberships: {
            create: { userId: row.user.id, role: 'CLIENT_ADMIN' },
          },
        },
        select: { id: true, name: true },
      })
    );
    activeOrgId = org.id;
    memberships = [{ orgId: org.id, orgName: org.name, role: 'CLIENT_ADMIN' }];
    await prisma.session
      .update({ where: { id: row.id }, data: { activeOrgId: org.id } })
      .catch(() => undefined);
  } else if (row.user.staffRole === 'NONE' && !activeOrgId && memberships.length > 0) {
    activeOrgId = memberships[0].orgId;
    await prisma.session
      .update({ where: { id: row.id }, data: { activeOrgId } })
      .catch(() => undefined);
  }

  return {
    sessionId: row.id,
    activeOrgId,
    expiresAt: row.expiresAt,
    user: {
      id: row.user.id,
      email: row.user.email,
      fullName: row.user.fullName,
      staffRole: row.user.staffRole,
      memberships,
    },
  };
}

export async function revokeSessionFromCookie(): Promise<{
  sessionId: string | null;
  userId: string | null;
}> {
  const store = await cookies();
  const rawToken = store.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return { sessionId: null, userId: null };

  const tokenHash = hashSessionToken(rawToken);
  const existing = await prisma.session.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, revokedAt: true },
  });

  if (existing && !existing.revokedAt) {
    await prisma.session.update({
      where: { id: existing.id },
      data: { revokedAt: new Date() },
    });
  }

  return {
    sessionId: existing?.id ?? null,
    userId: existing?.userId ?? null,
  };
}
