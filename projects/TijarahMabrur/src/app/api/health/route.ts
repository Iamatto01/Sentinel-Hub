import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true, db: 'ok' }, { status: 200 });
  } catch (err) {
    console.error('[health] Database probe failed:', err);
    return NextResponse.json({ ok: false, db: 'error' }, { status: 503 });
  }
}
