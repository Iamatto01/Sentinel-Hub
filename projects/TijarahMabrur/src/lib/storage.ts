import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

export const MAX_FILE_BYTES = 20 * 1024 * 1024; // 20 MB

export type AllowedMimeType = 'application/pdf' | 'image/png' | 'image/jpeg' | 'image/webp';

const MIME_EXTENSIONS: Record<AllowedMimeType, string> = {
  'application/pdf': '.pdf',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

/**
 * Inspect file magic bytes rather than trusting client-supplied MIME types or extensions.
 */
export function detectMimeFromMagicBytes(buf: Buffer): AllowedMimeType | null {
  if (buf.length < 4) return null;

  // PDF: "%PDF-"
  if (
    buf.length >= 5 &&
    buf[0] === 0x25 &&
    buf[1] === 0x50 &&
    buf[2] === 0x44 &&
    buf[3] === 0x46 &&
    buf[4] === 0x2d
  ) {
    return 'application/pdf';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    buf.length >= 12 &&
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

export function getStorageRoot(): string {
  return path.resolve(process.cwd(), process.env.STORAGE_DIR || './storage');
}

function resolveContainedPath(storageKey: string): string {
  const root = getStorageRoot();
  const normalizedKey = storageKey.replace(/\\/g, '/');
  if (normalizedKey.includes('..') || path.isAbsolute(normalizedKey)) {
    throw new Error('Invalid storage key');
  }
  const fullPath = path.resolve(root, normalizedKey);
  if (!fullPath.startsWith(root + path.sep) && fullPath !== root) {
    throw new Error('Storage path traversal blocked');
  }
  return fullPath;
}

export interface StoredFileMeta {
  storageKey: string;
  originalName: string;
  mimeType: AllowedMimeType;
  sizeBytes: number;
  sha256: string;
}

export async function savePrivateFile(params: {
  orgId: string;
  originalName: string;
  buffer: Buffer;
}): Promise<StoredFileMeta> {
  const { orgId, originalName, buffer } = params;
  if (!orgId || /[^A-Za-z0-9_-]/.test(orgId)) {
    throw new Error('Invalid organisation id for storage');
  }
  if (buffer.length === 0) {
    throw new Error('Empty files are not allowed');
  }
  if (buffer.length > MAX_FILE_BYTES) {
    throw new Error(`File exceeds maximum size of ${MAX_FILE_BYTES} bytes`);
  }

  const mimeType = detectMimeFromMagicBytes(buffer);
  if (!mimeType) {
    throw new Error('Unsupported file format. Only PDF, PNG, JPEG, and WebP are allowed.');
  }

  const safeOriginal = path.basename(originalName || 'upload').replace(/[\r\n]/g, '_');
  const ext = MIME_EXTENSIONS[mimeType];
  const storageKey = `${orgId}/${crypto.randomUUID()}${ext}`;
  const fullPath = resolveContainedPath(storageKey);

  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, buffer);

  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

  return {
    storageKey,
    originalName: safeOriginal,
    mimeType,
    sizeBytes: buffer.length,
    sha256,
  };
}

export async function readPrivateFile(storageKey: string): Promise<Buffer> {
  const fullPath = resolveContainedPath(storageKey);
  return fs.readFile(fullPath);
}

function getSigningSecret(): string {
  const secret = process.env.FILE_SIGNING_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('FILE_SIGNING_SECRET must be configured in production');
  }
  return 'dev-only-insecure-file-signing-secret';
}

export interface SignedFilePayload {
  fileId: string;
  orgId: string;
  exp: number;
}

export function signFileToken(params: {
  fileId: string;
  orgId: string;
  ttlSeconds?: number;
}): string {
  const ttl = params.ttlSeconds ?? 300;
  const payload: SignedFilePayload = {
    fileId: params.fileId,
    orgId: params.orgId,
    exp: Math.floor(Date.now() / 1000) + ttl,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyFileToken(token: string): SignedFilePayload | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SignedFilePayload;
    if (!parsed.fileId || !parsed.orgId || typeof parsed.exp !== 'number') {
      return null;
    }
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
