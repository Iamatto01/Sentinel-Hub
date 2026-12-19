import { NextResponse, type NextRequest } from 'next/server';
import { withTenantContext } from '@/lib/db';
import { AuthError, isStaffRole, requireOrgAccess } from '@/lib/rbac';
import { readPrivateFile, verifyFileToken } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const token = req.nextUrl.searchParams.get('token');
    if (!token) {
      return NextResponse.json({ error: 'Missing file access token' }, { status: 403 });
    }

    const payload = verifyFileToken(token);
    if (!payload || payload.fileId !== id) {
      return NextResponse.json({ error: 'Invalid or expired file link' }, { status: 403 });
    }

    const session = await requireOrgAccess(payload.orgId);

    const file = await withTenantContext(
      {
        isStaff: isStaffRole(session.user.staffRole),
        orgId: payload.orgId,
      },
      (tx) => tx.fileObject.findUnique({ where: { id: payload.fileId } })
    );

    if (!file) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    const bytes = await readPrivateFile(file.storageKey);
    const safeFileName = file.originalName.replace(/["\\\r\n]/g, '_');

    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        'Content-Type': file.mimeType,
        'Content-Length': String(bytes.length),
        'Content-Disposition': `inline; filename="${safeFileName}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[files] Download failed:', err);
    return NextResponse.json({ error: 'Unable to read file' }, { status: 500 });
  }
}
