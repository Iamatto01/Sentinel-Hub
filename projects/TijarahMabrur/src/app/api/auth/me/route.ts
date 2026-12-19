import { NextResponse } from 'next/server';
import { getSessionFromCookie } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getSessionFromCookie();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  return NextResponse.json({
    user: session.user,
    activeOrgId: session.activeOrgId,
    expiresAt: session.expiresAt,
  });
}
