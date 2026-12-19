import { prisma, withTenantContext } from '@/lib/db';
import { queryMachineryForTenant } from '@/lib/machinery-service';
import { isStaffRole, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { MachineryWorkspace } from './MachineryWorkspace';

export const dynamic = 'force-dynamic';

export default async function MachineryPage() {
  const session = await requireAuth();
  const tenantCtx = resolveTenantContext(session);
  const staff = isStaffRole(session.user.staffRole);

  const [{ machines, sites, counts }, organisations] = await Promise.all([
    queryMachineryForTenant(tenantCtx),
    staff
      ? withTenantContext({ isStaff: true }, (tx) =>
          tx.organisation.findMany({
            select: { id: true, name: true },
            orderBy: { name: 'asc' },
          })
        )
      : Promise.resolve(
          session.user.memberships.map((m) => ({
            id: m.orgId,
            name: m.orgName,
          }))
        ),
  ]);

  const canDelete =
    session.user.staffRole === 'SUPER_ADMIN' ||
    session.user.staffRole === 'TMSB_ADMIN' ||
    session.user.memberships.some((m) => m.role === 'CLIENT_ADMIN');

  const defaultOrgId =
    session.activeOrgId ?? session.user.memberships[0]?.orgId ?? organisations[0]?.id ?? '';

  return (
    <MachineryWorkspace
      initialMachines={machines}
      initialSites={sites}
      initialCounts={counts}
      organisations={organisations}
      defaultOrgId={defaultOrgId}
      isStaff={staff}
      canDelete={canDelete}
    />
  );
}
