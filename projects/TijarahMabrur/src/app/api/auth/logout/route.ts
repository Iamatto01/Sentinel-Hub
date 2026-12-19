import { NextResponse, type NextRequest } from 'next/server';
import { clearSessionCookie, revokeSessionFromCookie } from '@/lib/auth';
import { writeAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || null;
  const revoked = await revokeSessionFromCookie();
  await clearSessionCookie();

  if (revoked.userId) {
    await writeAuditLog({
      actorId: revoked.userId,
      action: 'LOGOUT',
      entityType: 'Session',
      entityId: revoked.sessionId,
      ip,
    });
  }

  return NextResponse.json({ ok: true });
}
