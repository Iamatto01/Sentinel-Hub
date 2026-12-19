import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Activity,
  Award,
  ClipboardCheck,
  Cog,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { getCurrentSession, isStaffRole } from '@/lib/rbac';
import { LogoutButton } from './LogoutButton';

export const dynamic = 'force-dynamic';

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', href: '/portal', icon: LayoutDashboard },
  { key: 'rfq', label: 'V5 RFQ & DB', href: '/portal/rfq', icon: FileSpreadsheet, staffOnly: true },
  { key: 'machinery', label: 'Machinery', href: '/portal/machinery', icon: Cog },
  { key: 'reports', label: 'Jobs & Reports', href: '/portal/reports', icon: Wrench },
  { key: 'calibration', label: 'Calibration', href: '/portal/calibration', icon: Activity },
  { key: 'hafyx', label: 'HAFYX / HIRARC', href: '/portal/hafyx', icon: ClipboardCheck },
  { key: 'training', label: 'Training', href: '/portal/training', icon: GraduationCap },
  { key: 'admin', label: 'Admin', href: '/portal/admin', icon: ShieldCheck, staffOnly: true },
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

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '224px minmax(0, 1fr)',
        minHeight: '100vh',
      }}
    >
      <aside
        style={{
          background: 'linear-gradient(180deg, var(--navy) 0%, var(--navy-2) 100%)',
          color: '#ffffff',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div
            style={{
              padding: '0 10px 20px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.14)',
              marginBottom: 18,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Award size={26} color="#ffb31b" />
              <strong style={{ fontSize: 22, letterSpacing: '-0.02em' }}>OSHone</strong>
            </div>
            <div style={{ marginTop: 4, fontSize: 14, color: '#c8d6e8' }}>
              Tijarah Mabrur Portal
            </div>
          </div>

          <nav aria-label="Portal navigation" style={{ display: 'grid', gap: 6 }}>
            {NAV_ITEMS.filter((item) => {
              if (item.key === 'admin') return canAccessAdmin;
              return !item.staffOnly || staff;
            }).map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    minHeight: 46,
                    padding: '0 14px',
                    borderRadius: 10,
                    fontSize: 16,
                    fontWeight: 600,
                    color: '#edf4fc',
                  }}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div
          style={{
            border: '1px solid rgba(255, 255, 255, 0.16)',
            borderRadius: 12,
            padding: 14,
            fontSize: 14,
            color: '#d8e5f5',
          }}
        >
          <div style={{ fontWeight: 700, color: '#ffffff' }}>{session.user.fullName}</div>
          <div style={{ marginTop: 4 }}>{activeOrg}</div>
        </div>
      </aside>

      <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header
          style={{
            minHeight: 72,
            background: '#ffffff',
            borderBottom: '1px solid var(--line)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 28px',
            gap: 16,
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>{activeOrg}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: 15, color: 'var(--muted)' }}>{session.user.email}</span>
            <LogoutButton />
          </div>
        </header>

        <main style={{ padding: '24px 28px', maxWidth: '100%', width: '100%' }}>{children}</main>
      </div>
    </div>
  );
}
