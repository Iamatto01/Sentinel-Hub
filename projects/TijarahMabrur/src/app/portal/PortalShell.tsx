'use client';

import './portal-grid.css';
import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Award,
  ClipboardCheck,
  Cog,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';
import { LogoutButton } from './LogoutButton';

export interface PortalNavItem {
  key: string;
  label: string;
  href: string;
}

const ICON_MAP = {
  dashboard: LayoutDashboard,
  rfq: FileSpreadsheet,
  machinery: Cog,
  reports: Wrench,
  calibration: Activity,
  hafyx: ClipboardCheck,
  training: GraduationCap,
  admin: ShieldCheck,
} as const;

interface PortalShellProps {
  navItems: PortalNavItem[];
  activeOrg: string;
  fullName: string;
  email: string;
  children: ReactNode;
}

export function PortalShell({
  navItems,
  activeOrg,
  fullName,
  email,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <>
      <div>
        <div
          style={{
            padding: '0 10px 20px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.14)',
            marginBottom: 18,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Award size={26} color="#ffb31b" />
              <strong style={{ fontSize: 22, letterSpacing: '-0.02em' }}>OSHone</strong>
            </div>
            <div style={{ marginTop: 4, fontSize: 14, color: '#c8d6e8' }}>
              OSHone Portal
            </div>
          </div>

          <button
            type="button"
            className="portal-mobile-close"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            style={{
              background: 'rgba(255,255,255,0.12)',
              border: 'none',
              borderRadius: 8,
              color: '#ffffff',
              width: 36,
              height: 36,
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <nav aria-label="Portal navigation" style={{ display: 'grid', gap: 6 }}>
          {navItems.map((item) => {
            const Icon = ICON_MAP[item.key as keyof typeof ICON_MAP] ?? LayoutDashboard;
            const active =
              item.href === '/portal'
                ? pathname === '/portal'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  minHeight: 46,
                  padding: '0 14px',
                  borderRadius: 10,
                  fontSize: 16,
                  fontWeight: active ? 700 : 600,
                  color: '#ffffff',
                  background: active ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
                  textDecoration: 'none',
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
          marginTop: 20,
          display: 'grid',
          gap: 10,
        }}
      >
        <div>
          <div style={{ fontWeight: 700, color: '#ffffff' }}>{fullName}</div>
          <div style={{ marginTop: 4, wordBreak: 'break-word' }}>{activeOrg}</div>
        </div>
        <Link
          href="/portal?editProfile=1"
          onClick={() => setMobileOpen(false)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 36,
            padding: '0 12px',
            borderRadius: 8,
            border: '1px solid rgba(255, 255, 255, 0.24)',
            background: 'rgba(255, 255, 255, 0.1)',
            color: '#ffffff',
            fontSize: 13.5,
            fontWeight: 700,
            textDecoration: 'none',
          }}
        >
          Edit Profile
        </Link>
      </div>
    </>
  );

  return (
    <div className="portal-shell">
      {/* Desktop sidebar */}
      <aside className="portal-sidebar">{navContent}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen ? (
        <div
          className="portal-drawer-backdrop"
          onClick={() => setMobileOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <aside
            className="portal-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </aside>
        </div>
      ) : null}

      <div className="portal-body">
        <header className="portal-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <button
              type="button"
              className="portal-mobile-menu-btn"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} />
            </button>
            <div
              className="portal-org-title"
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: 'var(--text)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {activeOrg}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            <span className="portal-user-email" style={{ fontSize: 15, color: 'var(--muted)' }}>
              {email}
            </span>
            <LogoutButton />
          </div>
        </header>

        <main className="portal-main">{children}</main>
      </div>
    </div>
  );
}
