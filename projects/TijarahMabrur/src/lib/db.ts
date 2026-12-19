import { Prisma, PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  __prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.__prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__prisma = prisma;
}

export interface TenantContext {
  orgId?: string | null;
  isStaff?: boolean;
}

/**
 * Execute database queries inside a transaction with transaction-local
 * PostgreSQL session variables (`app.org_id`, `app.is_staff`) set for RLS.
 */
export async function withTenantContext<T>(
  ctx: TenantContext,
  fn: (tx: Prisma.TransactionClient) => Promise<T>,
  client: PrismaClient = prisma
): Promise<T> {
  const orgId = ctx.orgId ?? '';
  const isStaff = ctx.isStaff ? 'true' : 'false';

  return client.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.org_id', ${orgId}, true)`;
    await tx.$executeRaw`SELECT set_config('app.is_staff', ${isStaff}, true)`;
    return fn(tx);
  });
}
