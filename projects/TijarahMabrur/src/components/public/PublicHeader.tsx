'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, LogIn, Menu, Search, ShieldCheck, UserCircle2, X } from 'lucide-react';
import { WIX_IMAGES } from './wix-media';

const ABOUT_ITEMS = [
  {
    label: 'Our Company',
    href: '/about',
    desc: 'About TMSB, certifications, competency & collaboration.',
  },
  {
    label: 'Meet Our Team',
    href: '/team',
    desc: 'Get to know our dedicated leadership & engineering team.',
  },
  {
    label: 'Our Gallery',
    href: '/gallery',
    desc: 'Experiencing our journey & successful industrial deliveries.',
  },
];

const WHAT_WE_DO_ITEMS = [
  {
    label: 'Our Core',
    href: '/#our-core',
    desc: 'DOSH Statutory, Annual Service, On-site Calibration & Service Contract.',
  },
  {
    label: 'OSH Assessment',
    href: '/osh-assessment',
    desc: 'HIRARC, CHRA, NRA, ERA, LEV & Indoor Air Quality assessments.',
  },
  {
    label: 'Our Expertise',
    href: '/expertise',
    desc: 'EPCC & AI, Eyesite PPE Safety AI, Fabrication & Steel Works.',
  },
  {
    label: 'Training',
    href: '/training',
    desc: 'HRD Corp claimable technical, safety & team-building programmes.',
  },
  {
    label: 'Maintenance',
    href: '/maintenance',
    desc: 'Annual servicing, NDT integrity testing, 3rd party & manpower.',
  },
];

export function PublicHeader() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<'about' | 'what' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<'about' | 'what' | null>('about');
  const navRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const isAboutActive = pathname === '/about' || pathname === '/team' || pathname === '/gallery';
  const isWhatActive =
    pathname === '/osh-assessment' ||
    pathname === '/expertise' ||
    pathname === '/maintenance' ||
    pathname?.startsWith('/training');

  return (
    <header className="wx-header" ref={navRef}>
      <div className="wx-header-inner">
        <Link href="/" className="wx-brand" aria-label="Tijarah Mabrur Home">
          <img
            src={WIX_IMAGES.logo}
            alt="Tijarah Mabrur Sdn. Bhd. Logo"
            className="wx-brand-logo"
          />
        </Link>

        <nav className="wx-nav" aria-label="Primary navigation">
          <Link href="/" className={`wx-nav-link ${pathname === '/' ? 'active' : ''}`}>
            Home
          </Link>

          <div
            className="tm-nav-item"
            onMouseEnter={() => setOpenMenu('about')}
            onMouseLeave={() => setOpenMenu((cur) => (cur === 'about' ? null : cur))}
          >
            <button
              type="button"
              className={`wx-nav-link ${isAboutActive ? 'active' : ''}`}
              aria-expanded={openMenu === 'about'}
              aria-haspopup="true"
              onClick={() => setOpenMenu((cur) => (cur === 'about' ? null : 'about'))}
            >
              About us
            </button>
            {openMenu === 'about' && (
              <div className="tm-dropdown" role="menu">
                {ABOUT_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="tm-dropdown-link"
                    role="menuitem"
                    onClick={() => setOpenMenu(null)}
                  >
                    <span className="tm-dropdown-title">{item.label}</span>
                    <span className="tm-dropdown-desc">{item.desc}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div
            className="tm-nav-item"
            onMouseEnter={() => setOpenMenu('what')}
            onMouseLeave={() => setOpenMenu((cur) => (cur === 'what' ? null : cur))}
          >
            <button
              type="button"
              className={`wx-nav-link ${isWhatActive ? 'active' : ''}`}
              aria-expanded={openMenu === 'what'}
              aria-haspopup="true"
              onClick={() => setOpenMenu((cur) => (cur === 'what' ? null : 'what'))}
            >
              What we do
            </button>
            {openMenu === 'what' && (
              <div className="tm-dropdown" role="menu">
                {WHAT_WE_DO_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="tm-dropdown-link"
                    role="menuitem"
                    onClick={() => setOpenMenu(null)}
                  >
                    <span className="tm-dropdown-title">{item.label}</span>
                    <span className="tm-dropdown-desc">{item.desc}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/contact" className={`wx-nav-link ${pathname === '/contact' ? 'active' : ''}`}>
            Contact
          </Link>
        </nav>

        <div className="wx-header-right">
          <Link href="/training" className="wx-search-btn" aria-label="Search courses and services">
            <Search size={18} />
          </Link>
          <Link href="/login" className="wx-login-link">
            <UserCircle2 size={30} strokeWidth={1.6} />
            <span>Log In</span>
          </Link>
        </div>

        <button
          type="button"
          className="wx-mobile-toggle"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="tm-mobile-drawer" role="dialog" aria-label="Mobile navigation">
          <Link href="/" className="tm-mobile-link" onClick={() => setMobileOpen(false)}>
            Home
          </Link>

          <div className="tm-mobile-group">
            <button
              type="button"
              className="tm-mobile-group-btn"
              aria-expanded={mobileGroup === 'about'}
              onClick={() => setMobileGroup((g) => (g === 'about' ? null : 'about'))}
            >
              <span>About us</span>
              <ChevronDown size={18} />
            </button>
            {mobileGroup === 'about' && (
              <div className="tm-mobile-sublinks">
                {ABOUT_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="tm-mobile-link"
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="tm-mobile-group">
            <button
              type="button"
              className="tm-mobile-group-btn"
              aria-expanded={mobileGroup === 'what'}
              onClick={() => setMobileGroup((g) => (g === 'what' ? null : 'what'))}
            >
              <span>What we do</span>
              <ChevronDown size={18} />
            </button>
            {mobileGroup === 'what' && (
              <div className="tm-mobile-sublinks">
                {WHAT_WE_DO_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="tm-mobile-link"
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/contact" className="tm-mobile-link" onClick={() => setMobileOpen(false)}>
            Contact
          </Link>

          <div style={{ display: 'grid', gap: 10, marginTop: 8 }}>
            <Link
              href="/login"
              className="tm-btn tm-btn-outline-light"
              onClick={() => setMobileOpen(false)}
            >
              <LogIn size={16} />
              <span>Log In</span>
            </Link>
            <Link
              href="/portal"
              className="tm-btn tm-btn-gold"
              onClick={() => setMobileOpen(false)}
            >
              <ShieldCheck size={16} />
              <span>ENTER OSHONE</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
