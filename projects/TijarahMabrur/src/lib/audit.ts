import type { Prisma } from '@prisma/client';
import { prisma } from './db';

export interface AuditEntry {
  actorId?: string | null;
  orgId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  ip?: string | null;
  before?: unknown;
  after?: unknown;
}

export async function writeAuditLog(entry: AuditEntry): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: entry.actorId ?? null,
        orgId: entry.orgId ?? null,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId ?? null,
        ipAddress: entry.ip ?? null,
        beforeJson: entry.before !== undefined ? (entry.before as Prisma.InputJsonValue) : undefined,
        afterJson: entry.after !== undefined ? (entry.after as Prisma.InputJsonValue) : undefined,
      },
    });
  } catch (err) {
    console.error('[audit] Failed to write audit log:', err);
  }
}
