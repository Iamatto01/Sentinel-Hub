import type { NextRequest } from 'next/server';
import type { Prisma } from '@prisma/client';
import type { AuthenticatedSession } from './auth';
import { AuthError, isStaffRole } from './rbac';
import { savePrivateFile, type AllowedMimeType } from './storage';

export function getClientIp(req: NextRequest): string | null {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip');
}

export function getPublicOrigin(req: NextRequest): string {
  const configured = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (configured) return configured.replace(/\/+$/, '');

  const fwdHost = req.headers.get('x-forwarded-host')?.split(',')[0].trim();
  const host = fwdHost || req.headers.get('host')?.trim();
  if (host) {
    const fwdProto = req.headers.get('x-forwarded-proto')?.split(',')[0].trim();
    const isLocal = /^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(host);
    const proto = fwdProto || (isLocal ? 'http' : 'https');
    return `${proto}://${host}`;
  }

  return req.nextUrl.origin;
}

export async function parseFieldsAndFiles(req: NextRequest): Promise<{
  fields: Record<string, unknown>;
  files: Record<string, File>;
  fileLists: Record<string, File[]>;
}> {
  const contentType = req.headers.get('content-type') || '';
  if (contentType.includes('multipart/form-data')) {
    const formData = await req.formData();
    const fields: Record<string, unknown> = {};
    const files: Record<string, File> = {};
    const fileLists: Record<string, File[]> = {};

    for (const [key, value] of formData.entries()) {
      if (typeof value === 'string') {
        fields[key] = value;
      } else if (value instanceof File && value.size > 0) {
        files[key] = value;
        if (!fileLists[key]) fileLists[key] = [];
        fileLists[key].push(value);
      }
    }
    return { fields, files, fileLists };
  }

  const json = (await req.json()) as Record<string, unknown>;
  return { fields: json ?? {}, files: {}, fileLists: {} };
}

export async function saveUploadedFileObject(
  tx: Prisma.TransactionClient,
  params: {
    orgId: string;
    file: File;
    uploadedById: string;
    allowedMimeTypes?: AllowedMimeType[];
  }
) {
  const arrayBuf = await params.file.arrayBuffer();
  const buffer = Buffer.from(arrayBuf);
  const stored = await savePrivateFile({
    orgId: params.orgId,
    originalName: params.file.name || 'upload',
    buffer,
  });

  if (params.allowedMimeTypes && !params.allowedMimeTypes.includes(stored.mimeType)) {
    throw new AuthError(
      `Invalid file type (${stored.mimeType}). Allowed: ${params.allowedMimeTypes.join(', ')}`,
      400
    );
  }

  return tx.fileObject.create({
    data: {
      orgId: params.orgId,
      storageKey: stored.storageKey,
      originalName: stored.originalName,
      mimeType: stored.mimeType,
      sizeBytes: stored.sizeBytes,
      sha256: stored.sha256,
      uploadedById: params.uploadedById,
    },
  });
}

export async function resolveSiteForOrg(
  tx: Prisma.TransactionClient,
  params: { orgId: string; siteId?: string | null; newSiteName?: string | null }
): Promise<string | null> {
  if (params.newSiteName) {
    const created = await tx.site.create({
      data: {
        orgId: params.orgId,
        name: params.newSiteName,
      },
      select: { id: true },
    });
    return created.id;
  }

  if (params.siteId) {
    const existing = await tx.site.findFirst({
      where: { id: params.siteId, orgId: params.orgId },
      select: { id: true },
    });
    if (!existing) {
      throw new AuthError('Selected site does not belong to this organisation', 400);
    }
    return existing.id;
  }

  return null;
}

export function canAdminOrgRecord(session: AuthenticatedSession, orgId: string): boolean {
  if (session.user.staffRole === 'SUPER_ADMIN' || session.user.staffRole === 'TMSB_ADMIN') {
    return true;
  }
  return session.user.memberships.some((m) => m.orgId === orgId && m.role === 'CLIENT_ADMIN');
}

export function resolveWriteOrgId(
  session: AuthenticatedSession,
  requestedOrgId?: string
): string {
  if (isStaffRole(session.user.staffRole)) {
    const orgId = requestedOrgId ?? session.activeOrgId;
    if (!orgId) {
      throw new AuthError('Select a client organisation before adding machinery', 400);
    }
    return orgId;
  }

  const clientOrgId = session.activeOrgId ?? session.user.memberships[0]?.orgId;
  if (!clientOrgId) {
    throw new AuthError('No organisation membership found', 403);
  }
  if (requestedOrgId && requestedOrgId !== clientOrgId) {
    throw new AuthError('Access denied for target organisation', 403);
  }
  return clientOrgId;
}
