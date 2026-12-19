import Link from 'next/link';
import type { Metadata } from 'next';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Cog,
  Flame,
  Package,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { ScrollReveal } from '@/components/public/ScrollReveal';
import { WIX_IMAGES } from '@/components/public/wix-media';

export const metadata: Metadata = {
  title: 'Maintenance & Services | Tijarah Mabrur',
  description:
    'Scheduled machinery maintenance contracts, annual PMT/PMA/PMD servicing, cleaning services, NDT & integrity testing, 3rd party verification, competent manpower, and industrial products.',
};

const MAINTENANCE_SERVICES = [
  {
    title: 'Annual Machinery Servicing (PMT / PMA / PMD)',
    icon: Wrench,
    desc: 'Scheduled preventive servicing, internal vessel/boiler cleaning, wire rope & brake checks, parts replacement, and pre-inspection readiness for DOSH annual renewal.',
    bullets: [
      'Pressure Vessels (PMT): internal cleaning, UT thickness test & valve calibration',
      'Hoists & Cranes (PMA): wire rope, hook, motor, brake, limit switch & load test',
      'Steam Boilers (PMD): furnace/tube cleaning, burner tuning & NDT checks',
    ],
  },
  {
    title: 'Cleaning Service',
    icon: Cog,
    desc: 'Industrial internal vessel cleaning, boiler descaling, heat exchanger tube cleaning, and tank degassing/washing to prepare equipment for statutory inspection.',
    bullets: [
      'Safe confined-space & chemical-assisted descaling procedures',
      'Boiler fire-side & water-side soot and scale removal',
      'Air receiver sludge draining and internal surface preparation',
    ],
  },
  {
    title: 'NDT & Integrity Test',
    icon: Activity,
    desc: 'Non-Destructive Testing (NDT) and integrity verification for pressure vessels, boilers, piping, and lifting structures to detect corrosion, thinning, or weld defects.',
    bullets: [
      'Ultrasonic Thickness (UT) gauging & corrosion mapping',
      'Dye Penetrant Testing (PT) & Magnetic Particle Testing (MT)',
      'Hydrostatic pressure testing & PSTT advanced NDT coordination',
    ],
  },
  {
    title: '3rd Party Inspection & Verification',
    icon: ShieldCheck,
    desc: 'Independent pre-inspection verification, DOSH MyKKP & MySKUD submission support, and third-party engineering witness testing for new or relocated machinery.',
    bullets: [
      'Pre-DOSH inspection checklist & rectification advisory',
      'Authorized Examiner (AE) & Competent Person coordination',
      'Digital inspection report archiving inside OSHone Portal',
    ],
  },
  {
    title: 'Competent Manpower Supply',
    icon: Users,
    desc: 'Deployment of certified and experienced safety and machinery personnel to keep your facility compliant with Malaysian statutory manning requirements.',
    bullets: [
      'Certified Boilermen (Grade 1 & 2) & Steam Engineers',
      'Safety & Health Officers (SHO) & Site Safety Supervisors (SSS)',
      'Authorised Gas Testers (AGT) & Confined Space Standby Persons',
    ],
  },
  {
    title: 'Industrial Product Supply',
    icon: Package,
    desc: 'Supply of certified pressure equipment, air systems, pneumatic fittings, and eco-friendly industrial maintenance consumables.',
    bullets: [
      'Pressure Vessels & Air Receivers (with DOSH design approval)',
      'Puma Compressors & Pneumatic Accessories',
      'Vapor & BioSolv industrial cleaning/maintenance solutions',
    ],
  },
];

export default function MaintenancePage() {
  return (
    <PublicShell>
      <section className="tm-page-banner">
        <img
          src={WIX_IMAGES.homePhotos.maintenanceTeam}
          alt="Machinery Maintenance and Industrial Services"
          className="tm-hero-bg"
        />
        <div className="tm-hero-overlay" />
        <div className="tm-container" style={{ position: 'relative', zIndex: 2 }}>
          <ScrollReveal>
            <div className="tm-eyebrow">
              <Flame size={15} />
              <span>Preventive Maintenance &amp; Plant Support</span>
            </div>
            <h1>Maintenance &amp; Industrial Services</h1>
            <p>
              Reliable machinery care without operational disruption — covering annual servicing,
              industrial cleaning, NDT integrity testing, 3rd party verification, competent
              manpower, and certified equipment supply.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 22 }}>
              <Link href="/#contract-signup" className="tm-btn tm-btn-gold">
                <span>Sign Up for Maintenance Contract</span>
                <ArrowRight size={16} />
              </Link>
              <Link href="/contact?service=Maintenance%20%26%20NDT" className="tm-btn tm-btn-outline-light">
                <span>Request Service Quote</span>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="tm-section">
        <div className="tm-container">
          <ScrollReveal>
            <div className="tm-section-head">
              <div className="tm-section-kicker">Our Service &amp; Product Scope</div>
              <h2>End-to-End Machinery Care &amp; Statutory Readiness</h2>
              <p>
                Every maintenance engagement integrates cleanly with your OSHone machinery register,
                giving you digital service reports, calibration certificates, and CF renewal tracking.
              </p>
            </div>
          </ScrollReveal>

          <div className="tm-grid-2">
            {MAINTENANCE_SERVICES.map((svc, idx) => {
              const Icon = svc.icon;
              return (
                <ScrollReveal key={svc.title} delayMs={(idx % 2) * 70}>
                  <article className="tm-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 12,
                          background: 'var(--tm-blue-soft)',
                          color: 'var(--tm-blue)',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Icon size={22} />
                      </div>
                      <h2 style={{ margin: 0, fontSize: 20, color: 'var(--tm-navy)' }}>
                        {svc.title}
                      </h2>
                    </div>

                    <p style={{ margin: '0 0 14px', color: 'var(--tm-muted)', lineHeight: 1.65 }}>
                      {svc.desc}
                    </p>

                    <ul style={{ margin: '0 0 18px', padding: 0, listStyle: 'none', display: 'grid', gap: 7 }}>
                      {svc.bullets.map((b) => (
                        <li key={b} style={{ display: 'flex', gap: 8, fontSize: 15 }}>
                          <CheckCircle2 size={16} color="#16a34a" style={{ flexShrink: 0, marginTop: 4 }} />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>

                    <div style={{ marginTop: 'auto' }}>
                      <Link
                        href={`/contact?service=${encodeURIComponent(svc.title)}`}
                        className="tm-btn tm-btn-outline-dark"
                      >
                        <span>Inquire About This Service</span>
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
