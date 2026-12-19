import Link from 'next/link';
import type { Metadata } from 'next';
import { Award, Building2, CheckCircle2, ShieldCheck, Users } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { ScrollReveal } from '@/components/public/ScrollReveal';
import { WIX_IMAGES } from '@/components/public/wix-media';

export const metadata: Metadata = {
  title: 'Our Company | Tijarah Mabrur',
  description:
    'About Tijarah Mabrur (M) Sdn. Bhd. — 20 years of combined experience in DOSH statutory inspection, machinery maintenance, pressure vessels, EPCC, training & AI integration.',
};

const KEY_PERSONS = [
  {
    name: 'Shalihin Idris',
    role: 'Director',
    image: WIX_IMAGES.about.directors.shalihin,
    bio: 'Leads corporate governance, strategic partnerships, and statutory compliance across industrial sectors in Malaysia.',
  },
  {
    name: 'Syukri Yusof',
    role: 'Technical Director',
    image: WIX_IMAGES.about.directors.syukri,
    bio: 'Oversees DOSH MySKUD/MyKKP engineering design approvals, NDT integrity testing, calibration, and annual machinery maintenance.',
  },
  {
    name: 'Adan Hodzic',
    role: 'International Relation Director',
    image: WIX_IMAGES.about.directors.adan,
    bio: 'Drives international collaborations, HRD Corp training development, and Industry 4.0 safety technology partnerships.',
  },
];

const ORG_DIVISIONS = [
  'Manager',
  'HR & Admin',
  'DOSH & Maintenance Div.',
  'Engineering Div.',
  'Training Div.',
  'Safety & AI',
  'EPCC',
];

export default function AboutPage() {
  return (
    <PublicShell>
      {/* Hero Banner */}
      <section className="tm-page-banner">
        <img
          src={WIX_IMAGES.about.heroBanner}
          alt="Tijarah Mabrur engineering operations"
          className="tm-hero-bg"
        />
        <div className="tm-hero-overlay" />
        <div className="tm-container" style={{ position: 'relative', zIndex: 2 }}>
          <ScrollReveal>
            <div className="tm-eyebrow">
              <Building2 size={15} />
              <span>20 Years of Combined Experience</span>
            </div>
            <h1>We Have the Know-How You Need</h1>
            <p>
              About Tijarah Mabrur (M) Sdn. Bhd. — our mission, DOSH &amp; HRDC certifications,
              technical competency, and strategic industry collaborations.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* About Us */}
      <section className="tm-section">
        <div className="tm-container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 32,
              alignItems: 'center',
            }}
          >
            <ScrollReveal>
              <div className="tm-section-kicker">About Us</div>
              <h2 style={{ margin: '0 0 16px', fontSize: 32, color: 'var(--tm-navy)' }}>
                Tijarah Mabrur (M) Sdn. Bhd.
              </h2>
              <div style={{ display: 'grid', gap: 14, color: 'var(--tm-muted)', lineHeight: 1.7 }}>
                <p style={{ margin: 0 }}>
                  Tijarah Mabrur (M) Sdn Bhd is a dynamic and forward-thinking company committed to
                  excellence in engineering, compliance, and innovation. We specialize in delivering
                  comprehensive DOSH statutory inspection and consultancy services, ensuring strict
                  adherence to safety regulations and operational standards across industrial
                  sectors. Our core expertise also encompasses machinery services and maintenance,
                  where we offer reliable solutions to maximize equipment lifespan and efficiency.
                </p>
                <p style={{ margin: 0 }}>
                  Tijarah Mabrur delivers custom-built pressure vessels and mechanical systems
                  tailored to client specifications, meeting both local and international standards.
                  We also undertake EPCC (Engineering, Procurement, Construction, and Commissioning)
                  projects, providing turnkey solutions for industrial and infrastructure
                  development.
                </p>
                <p style={{ margin: 0 }}>
                  In support of industry competence and development, we are a recognized training
                  provider, offering technical and regulatory training programs to upskill the
                  current and future workforce. Embracing the future of industrial automation,
                  Tijarah Mabrur is also at the forefront of robotic customization and artificial
                  intelligence integration, helping businesses transition into Industry 4.0 with
                  smart, scalable solutions.
                </p>
                <p style={{ margin: 0, fontWeight: 600, color: 'var(--tm-navy)' }}>
                  Driven by integrity and innovation, Tijarah Mabrur (M) Sdn Bhd stands as a
                  trusted partner across all industrial sectors in Malaysia and beyond.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={100}>
              <div style={{ display: 'grid', gap: 16 }}>
                <div className="tm-card" style={{ background: 'var(--tm-navy)', color: '#ffffff' }}>
                  <div className="tm-quicksand" style={{ color: '#fbbf24', fontWeight: 700, fontSize: 13 }}>
                    MOTTO
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 800, margin: '4px 0 8px' }}>
                    &ldquo;Your Reliable Partner&rdquo;
                  </div>
                  <div style={{ fontSize: 14, color: '#cfe0f5' }}>
                    SSM: 202201023780 (1469477-U) • Kuala Lumpur HQ, Penang, Johor &amp; Semenyih
                    Fabrication Yard.
                  </div>
                </div>

                <div className="tm-card">
                  <div className="tm-quicksand" style={{ color: 'var(--tm-blue)', fontWeight: 700, fontSize: 13 }}>
                    VISION
                  </div>
                  <p style={{ margin: '6px 0 0', fontSize: 16, fontWeight: 600, color: 'var(--tm-navy)' }}>
                    To become a pioneer in systematic OSH practice &amp; machinery maintenance from
                    authority to stakeholder in Malaysia.
                  </p>
                </div>

                <div className="tm-card">
                  <div className="tm-quicksand" style={{ color: 'var(--tm-blue)', fontWeight: 700, fontSize: 13 }}>
                    MISSION
                  </div>
                  <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
                    {[
                      'Prioritize safety in all operations',
                      'Deliver task-oriented and satisfactory services',
                      'Foster open and friendly customer relationships',
                      'Emphasize task completion over monetary gains',
                    ].map((m) => (
                      <li key={m} style={{ display: 'flex', gap: 8, fontSize: 15 }}>
                        <CheckCircle2 size={16} color="#16a34a" style={{ flexShrink: 0, marginTop: 4 }} />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Safety Policy */}
      <section className="tm-section tm-section-alt">
        <div className="tm-container">
          <ScrollReveal>
            <div className="tm-card" style={{ padding: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <ShieldCheck size={24} color="#1769ff" />
                <h2 style={{ margin: 0, fontSize: 26, color: 'var(--tm-navy)' }}>Safety Policy</h2>
              </div>
              <p style={{ margin: '0 0 18px', color: 'var(--tm-muted)', fontSize: 16 }}>
                Tijarah Mabrur is committed to providing a safe and healthy workplace, ensuring the
                welfare of all staff and participants in accordance with legal requirements. The
                company aims to:
              </p>
              <div className="tm-grid-2" style={{ gap: 12 }}>
                {[
                  'Comply with relevant occupational health and safety laws and strive towards zero accidents.',
                  'Provide adequate resources for safety and health activities, including continuous awareness through information sharing, education, and training.',
                  'Ensure that all employees consider safety and health as a common concern and practice at all times.',
                  'Investigate causes of accidents and implement preventive measures.',
                  'Regularly review and improve safety policies.',
                ].map((item) => (
                  <div
                    key={item}
                    style={{
                      display: 'flex',
                      gap: 10,
                      padding: 14,
                      borderRadius: 12,
                      background: 'var(--tm-bg)',
                      border: '1px solid var(--tm-line)',
                    }}
                  >
                    <CheckCircle2 size={18} color="#1769ff" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span style={{ fontSize: 15 }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Registered & Partners */}
      <section className="tm-section">
        <div className="tm-container">
          <ScrollReveal>
            <div className="tm-section-head">
              <div className="tm-section-kicker">Credentials &amp; Collaborations</div>
              <h2>Registered Authorities &amp; Our Partners</h2>
              <p>
                Officially registered with SSM, CIDB, MOF, DOSH (JKKP), and HRDC to deliver
                certified engineering, statutory inspection, and accredited workforce training.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <div className="tm-card" style={{ marginBottom: 24 }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-around',
                  gap: 24,
                }}
              >
                {WIX_IMAGES.registeredWith.map((badge) => (
                  <div key={badge.label} style={{ textAlign: 'center' }}>
                    <img
                      src={badge.url}
                      alt={badge.label}
                      style={{ height: 56, width: 'auto', objectFit: 'contain' }}
                    />
                    <div style={{ marginTop: 6, fontSize: 13, fontWeight: 700, color: 'var(--tm-navy)' }}>
                      {badge.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={80}>
            <div className="tm-card">
              <div
                className="tm-quicksand"
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--tm-muted)',
                  marginBottom: 14,
                }}
              >
                Our Partners &amp; Collaborations
              </div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-around',
                  gap: 20,
                }}
              >
                {WIX_IMAGES.about.partnerLogos.map((logoUrl, i) => (
                  <img
                    key={logoUrl}
                    src={logoUrl}
                    alt={`Tijarah Mabrur Industry Partner ${i + 1}`}
                    style={{ height: 48, width: 'auto', objectFit: 'contain' }}
                  />
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Key Person & Organizational Chart */}
      <section className="tm-section tm-section-alt">
        <div className="tm-container">
          <ScrollReveal>
            <div className="tm-section-head">
              <div className="tm-section-kicker">Key Persons</div>
              <h2>Leadership &amp; Organizational Structure</h2>
              <p>Experienced directors leading engineering, DOSH compliance, and training divisions.</p>
            </div>
          </ScrollReveal>

          <div className="tm-grid-3" style={{ marginBottom: 32 }}>
            {KEY_PERSONS.map((person, idx) => (
              <ScrollReveal key={person.name} delayMs={idx * 80}>
                <article className="tm-card" style={{ height: '100%', padding: 0, overflow: 'hidden' }}>
                  <img
                    src={person.image}
                    alt={`${person.name} — ${person.role}`}
                    style={{ width: '100%', height: 280, objectFit: 'cover', objectPosition: 'top' }}
                  />
                  <div style={{ padding: 22 }}>
                    <div
                      className="tm-quicksand"
                      style={{ fontSize: 13, fontWeight: 700, color: 'var(--tm-blue)' }}
                    >
                      {person.role}
                    </div>
                    <h3 style={{ margin: '4px 0 8px', fontSize: 21, color: 'var(--tm-navy)' }}>
                      {person.name}
                    </h3>
                    <p style={{ margin: 0, fontSize: 15, color: 'var(--tm-muted)', lineHeight: 1.6 }}>
                      {person.bio}
                    </p>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal>
            <div className="tm-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <Users size={22} color="#1769ff" />
                <h3 style={{ margin: 0, fontSize: 20, color: 'var(--tm-navy)' }}>
                  Organizational Chart — Core Divisions
                </h3>
              </div>
              <div className="tm-grid-4" style={{ gap: 12 }}>
                {ORG_DIVISIONS.map((divName) => (
                  <div
                    key={divName}
                    style={{
                      padding: '14px 16px',
                      borderRadius: 12,
                      background: 'var(--tm-bg)',
                      border: '1px solid var(--tm-line)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      fontWeight: 600,
                      color: 'var(--tm-navy)',
                    }}
                  >
                    <Award size={18} color="#ffb31b" style={{ flexShrink: 0 }} />
                    <span>{divName}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 20 }}>
                <Link href="/team" className="tm-btn tm-btn-blue">
                  Meet Our Team
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </PublicShell>
  );
}
