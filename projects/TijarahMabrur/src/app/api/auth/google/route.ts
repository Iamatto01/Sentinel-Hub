import crypto from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { isSecureCookieEnabled } from '@/lib/auth';
import { getPublicOrigin } from '@/lib/request-helpers';

export async function GET(req: NextRequest) {
  const origin = getPublicOrigin(req);
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return NextResponse.redirect(new URL('/login?error=google_not_configured', origin));
  }

  const state = crypto.randomBytes(24).toString('hex');
  const redirectUri = `${origin}/api/auth/google/callback`;

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'openid email profile');
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('prompt', 'select_account');

  const res = NextResponse.redirect(authUrl.toString());
  res.cookies.set('tm_oauth_state', state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookieEnabled(),
    path: '/',
    maxAge: 600,
  });
  return res;
}
