import { prisma, withTenantContext } from '@/lib/db';
import { getExpiryStatus } from '@/lib/expiry';
import { parseStoredLayout } from '@/lib/portal-layout';
import { requireAuth, resolveTenantContext } from '@/lib/rbac';
import { PortalDashboardClient } from './PortalDashboardClient';

export const dynamic = 'force-dynamic';

export default async function PortalDashboardPage() {
  const session = await requireAuth();
  const tenantCtx = resolveTenantContext(session);
  const canCustomize =
    session.user.staffRole === 'SUPER_ADMIN' || session.user.staffRole === 'TMSB_ADMIN';

  const [summary, layoutRow] = await Promise.all([
    withTenantContext(tenantCtx, async (tx) => {
      const machines = await tx.machine.findMany({
        select: {
          id: true,
          category: true,
          name: true,
          registrationNo: true,
          cfExpiryDate: true,
          site: { select: { name: true } },
        },
        orderBy: { cfExpiryDate: 'asc' },
      });

      const [openJobs, assessments] = await Promise.all([
        tx.job.count({ where: { status: { in: ['SCHEDULED', 'IN_PROGRESS'] } } }),
        tx.assessment.count(),
      ]);

      return { machines, openJobs, assessments };
    }),
    prisma.portalLayout.findUnique({
      where: { slug: 'dashboard' },
    }),
  ]);

  const evaluated = summary.machines.map((m) => {
    const expiry = getExpiryStatus(m.cfExpiryDate);
    return {
      id: m.id,
      category: m.category,
      registrationNo: m.registrationNo,
      name: m.name,
      siteName: m.site?.name ?? null,
      expiryStatus: expiry.status,
      daysRemaining: expiry.daysRemaining,
    };
  });

  const initialWidgets = parseStoredLayout(layoutRow?.layoutJson);

  return (
    <PortalDashboardClient
      canCustomize={canCustomize}
      initialWidgets={initialWidgets}
      summary={{
        totalMachinery: evaluated.length,
        greenCount: evaluated.filter((m) => m.expiryStatus === 'GREEN').length,
        yellowCount: evaluated.filter((m) => m.expiryStatus === 'YELLOW').length,
        redCount: evaluated.filter((m) => m.expiryStatus === 'RED').length,
        openJobs: summary.openJobs,
        assessments: summary.assessments,
        machines: evaluated,
      }}
    />
  );
}
