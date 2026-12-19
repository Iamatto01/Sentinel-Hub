import crypto from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { createSession, hashPassword, setSessionCookie } from '@/lib/auth';
import { prisma, withTenantContext } from '@/lib/db';
import { getClientIp, getPublicOrigin } from '@/lib/request-helpers';

export async function GET(req: NextRequest) {
  const origin = getPublicOrigin(req);
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL('/login?error=google_not_configured', origin));
  }

  const code = req.nextUrl.searchParams.get('code');
  const state = req.nextUrl.searchParams.get('state');
  const expectedState = req.cookies.get('tm_oauth_state')?.value;

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(new URL('/login?error=google_state_invalid', origin));
  }

  const redirectUri = `${origin}/api/auth/google/callback`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(new URL('/login?error=google_token_failed', origin));
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    return NextResponse.redirect(new URL('/login?error=google_token_failed', origin));
  }

  const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  if (!profileRes.ok) {
    return NextResponse.redirect(new URL('/login?error=google_profile_failed', origin));
  }

  const profile = (await profileRes.json()) as {
    email?: string;
    email_verified?: boolean;
    name?: string;
  };

  if (!profile.email || profile.email_verified === false) {
    return NextResponse.redirect(new URL('/login?error=google_email_unverified', origin));
  }

  const email = profile.email.toLowerCase();
  const fullName = (profile.name || email.split('@')[0]).trim();
  const ip = getClientIp(req);
  const userAgent = req.headers.get('user-agent') || null;

  let user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      fullName: true,
      staffRole: true,
      isActive: true,
      memberships: { select: { orgId: true }, take: 1 },
    },
  });

  let isNewUser = false;
  let activeOrgId: string | null = null;

  if (!user) {
    isNewUser = true;
    const passwordHash = await hashPassword(crypto.randomBytes(32).toString('hex'));
    const created = await withTenantContext({ isStaff: true, orgId: null }, async (tx) => {
      const org = await tx.organisation.create({
        data: {
          name: `${fullName}'s Organisation`,
          contractStatus: 'ACTIVE',
          sites: { create: { name: 'Main Site' } },
        },
        select: { id: true },
      });
      const u = await tx.user.create({
        data: {
          email,
          fullName,
          passwordHash,
          staffRole: 'NONE',
          isActive: true,
          lastLoginAt: new Date(),
          memberships: {
            create: { orgId: org.id, role: 'CLIENT_ADMIN' },
          },
        },
        select: {
          id: true,
          email: true,
          fullName: true,
          staffRole: true,
          isActive: true,
          memberships: { select: { orgId: true }, take: 1 },
        },
      });
      return { user: u, orgId: org.id };
    });
    user = created.user;
    activeOrgId = created.orgId;
  } else {
    if (!user.isActive) {
      return NextResponse.redirect(new URL('/login?error=account_disabled', origin));
    }

    if (user.staffRole === 'NONE' && user.memberships.length === 0) {
      const existingUserId = user.id;
      const existingFullName = user.fullName;
      const org = await withTenantContext({ isStaff: true, orgId: null }, (tx) =>
        tx.organisation.create({
          data: {
            name: `${existingFullName}'s Organisation`,
            contractStatus: 'ACTIVE',
            sites: { create: { name: 'Main Site' } },
            memberships: {
              create: { userId: existingUserId, role: 'CLIENT_ADMIN' },
            },
          },
          select: { id: true },
        })
      );
      activeOrgId = org.id;
    } else {
      activeOrgId = user.memberships[0]?.orgId ?? null;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date(), failedLoginAttempts: 0, lockedUntil: null },
    });
  }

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
    action: isNewUser ? 'USER_REGISTERED' : 'USER_LOGIN',
    entityType: 'User',
    entityId: user.id,
    ip,
    after: { email: user.email, method: 'google_oauth' },
  });

  const res = NextResponse.redirect(new URL('/portal', origin));
  res.cookies.delete('tm_oauth_state');
  return res;
}
