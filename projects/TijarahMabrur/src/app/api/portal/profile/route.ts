import { NextResponse, type NextRequest } from 'next/server';
import { prisma, withTenantContext } from '@/lib/db';
import { AuthError, isStaffRole, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { parseFieldsAndFiles, saveUploadedFileObject } from '@/lib/request-helpers';
import { signFileToken } from '@/lib/storage';

export const dynamic = 'force-dynamic';

interface StoredOrgProfile {
  logoFileId?: string | null;
  logoUrl?: string | null;
  completedAt?: string | null;
}

export async function GET() {
  try {
    const session = await requireAuth();
    const staff = isStaffRole(session.user.staffRole);
    const tenantCtx = resolveTenantContext(session);
    const orgId = tenantCtx.orgId;

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { fullName: true, email: true, phone: true },
    });

    const org = orgId
      ? await withTenantContext({ isStaff: true, orgId: null }, (tx) =>
          tx.organisation.findUnique({
            where: { id: orgId },
            select: { id: true, name: true, ssmNo: true, address: true },
          })
        )
      : null;

    const profileRow = orgId
      ? await prisma.portalLayout.findUnique({ where: { slug: `profile:${orgId}` } })
      : null;
    const stored = (profileRow?.layoutJson ?? {}) as StoredOrgProfile;

    const logoUrl =
      stored.logoFileId && orgId
        ? `/api/files/${stored.logoFileId}?token=${signFileToken({ fileId: stored.logoFileId, orgId, ttlSeconds: 3600 })}`
        : null;

    return NextResponse.json({
      isStaff: staff,
      fullName: user?.fullName ?? session.user.fullName,
      email: user?.email ?? session.user.email,
      phone: user?.phone ?? '',
      orgId,
      companyName: org?.name ?? '',
      ssmNo: org?.ssmNo ?? '',
      address: org?.address ?? '',
      logoUrl,
      completed: Boolean(stored.completedAt) || staff,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[portal/profile GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load profile' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const orgId = tenantCtx.orgId;

    if (!orgId) {
      return NextResponse.json({ error: 'No organisation linked to this account' }, { status: 400 });
    }

    const { fields, files } = await parseFieldsAndFiles(req);
    const fullName = typeof fields.fullName === 'string' ? fields.fullName.trim() : '';
    const companyName = typeof fields.companyName === 'string' ? fields.companyName.trim() : '';
    const ssmNo = typeof fields.ssmNo === 'string' ? fields.ssmNo.trim() : '';
    const phone = typeof fields.phone === 'string' ? fields.phone.trim() : '';
    const address = typeof fields.address === 'string' ? fields.address.trim() : '';

    if (!fullName || !companyName) {
      return NextResponse.json(
        { error: 'Full name and company name are required' },
        { status: 400 }
      );
    }

    const existingRow = await prisma.portalLayout.findUnique({
      where: { slug: `profile:${orgId}` },
    });
    const prev = (existingRow?.layoutJson ?? {}) as StoredOrgProfile;

    let logoFileId = prev.logoFileId ?? null;
    let logoUrl = prev.logoUrl ?? null;

    await withTenantContext({ isStaff: true, orgId }, async (tx) => {
      if (files.logo) {
        const saved = await saveUploadedFileObject(tx, {
          orgId,
          file: files.logo,
          uploadedById: session.user.id,
          allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
        });
        logoFileId = saved.id;
        logoUrl = `/api/files/${saved.id}`;
      }

      await tx.organisation.update({
        where: { id: orgId },
        data: {
          name: companyName.slice(0, 140),
          ssmNo: ssmNo ? ssmNo.slice(0, 60) : null,
          address: address ? address.slice(0, 300) : null,
        },
      });
    });

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        fullName: fullName.slice(0, 120),
        phone: phone ? phone.slice(0, 40) : null,
      },
    });

    const completedAt = new Date().toISOString();
    await prisma.portalLayout.upsert({
      where: { slug: `profile:${orgId}` },
      create: {
        slug: `profile:${orgId}`,
        layoutJson: { logoFileId, logoUrl, completedAt },
        updatedById: session.user.id,
      },
      update: {
        layoutJson: { logoFileId, logoUrl, completedAt },
        updatedById: session.user.id,
      },
    });

    const signedLogoUrl =
      logoFileId && orgId
        ? `/api/files/${logoFileId}?token=${signFileToken({ fileId: logoFileId, orgId, ttlSeconds: 3600 })}`
        : null;

    return NextResponse.json({
      ok: true,
      fullName,
      companyName,
      ssmNo,
      phone,
      address,
      logoUrl: signedLogoUrl,
      completed: true,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    if (err instanceof Error && /Unsupported file format|exceeds maximum size/.test(err.message)) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error('[portal/profile POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to save profile' }, { status: 500 });
  }
}
