import { redirect } from 'next/navigation';
import { getCurrentSession, isStaffRole } from '@/lib/rbac';
import { PortalShell, type PortalNavItem } from './PortalShell';

export const dynamic = 'force-dynamic';

const NAV_ITEMS: Array<PortalNavItem & { staffOnly?: boolean }> = [
  { key: 'dashboard', label: 'Dashboard', href: '/portal' },
  { key: 'rfq', label: 'V5 RFQ & DB', href: '/portal/rfq', staffOnly: true },
  { key: 'machinery', label: 'Machinery', href: '/portal/machinery' },
  { key: 'reports', label: 'Jobs & Reports', href: '/portal/reports' },
  { key: 'calibration', label: 'Calibration', href: '/portal/calibration' },
  { key: 'hafyx', label: 'HAFYX / HIRARC', href: '/portal/hafyx' },
  { key: 'training', label: 'Training', href: '/portal/training' },
  { key: 'admin', label: 'Admin', href: '/portal/admin', staffOnly: true },
];

export default async function PortalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getCurrentSession();
  if (!session) {
    redirect('/login');
  }

  const staff = isStaffRole(session.user.staffRole);
  const canAccessAdmin =
    session.user.staffRole === 'SUPER_ADMIN' || session.user.staffRole === 'TMSB_ADMIN';
  const activeOrg =
    session.user.memberships.find((m) => m.orgId === session.activeOrgId)?.orgName ??
    session.user.memberships[0]?.orgName ??
    (staff ? 'Tijarah Mabrur Staff (All Clients)' : 'No Organisation');

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (item.key === 'admin') return canAccessAdmin;
    return !item.staffOnly || staff;
  }).map(({ key, label, href }) => ({ key, label, href }));

  return (
    <PortalShell
      navItems={visibleNavItems}
      activeOrg={activeOrg}
      fullName={session.user.fullName}
      email={session.user.email}
    >
      {children}
    </PortalShell>
  );
}
