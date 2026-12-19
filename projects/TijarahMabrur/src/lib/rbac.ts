import { cache } from 'react';
import { StaffRole } from '@prisma/client';
import { getSessionFromCookie, type AuthenticatedSession } from './auth';
import type { TenantContext } from './db';

export class AuthError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 401) {
    super(message);
    this.name = 'AuthError';
    this.statusCode = statusCode;
  }
}

export const getCurrentSession = cache(async (): Promise<AuthenticatedSession | null> => {
  return getSessionFromCookie();
});

export function isStaffRole(role: StaffRole): boolean {
  return role !== StaffRole.NONE;
}

export async function requireAuth(): Promise<AuthenticatedSession> {
  const session = await getCurrentSession();
  if (!session) {
    throw new AuthError('Authentication required', 401);
  }
  return session;
}

export async function requireStaff(allowed?: StaffRole[]): Promise<AuthenticatedSession> {
  const session = await requireAuth();
  if (!isStaffRole(session.user.staffRole)) {
    throw new AuthError('Staff access required', 403);
  }
  if (allowed && !allowed.includes(session.user.staffRole)) {
    throw new AuthError('Insufficient staff permissions', 403);
  }
  return session;
}

export async function requireOrgAccess(orgId: string): Promise<AuthenticatedSession> {
  const session = await requireAuth();
  if (isStaffRole(session.user.staffRole)) {
    return session;
  }
  const hasMembership = session.user.memberships.some((m) => m.orgId === orgId);
  if (!hasMembership) {
    throw new AuthError('Access denied for this organisation', 403);
  }
  return session;
}

export function resolveTenantContext(
  session: AuthenticatedSession,
  requestedOrgId?: string | null
): TenantContext {
  const staff = isStaffRole(session.user.staffRole);
  if (staff) {
    return {
      isStaff: true,
      orgId: requestedOrgId ?? session.activeOrgId ?? null,
    };
  }

  const candidateOrgId =
    requestedOrgId ?? session.activeOrgId ?? session.user.memberships[0]?.orgId ?? null;
  const valid = session.user.memberships.some((m) => m.orgId === candidateOrgId);

  if (!valid || !candidateOrgId) {
    throw new AuthError('No valid organisation membership found', 403);
  }

  return {
    isStaff: false,
    orgId: candidateOrgId,
  };
}
