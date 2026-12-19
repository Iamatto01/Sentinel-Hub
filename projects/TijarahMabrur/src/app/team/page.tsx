import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Mail, Phone, Users } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { ScrollReveal } from '@/components/public/ScrollReveal';
import { TMSB_CONTACT, WIX_IMAGES } from '@/components/public/wix-media';

export const metadata: Metadata = {
  title: 'Meet Our Team | Tijarah Mabrur',
  description:
    'Meet the dedicated directors, engineers, DOSH compliance specialists, trainers, and operations personnel at Tijarah Mabrur (M) Sdn. Bhd.',
};

const TEAM_MEMBERS = [
  {
    name: 'Shalihin Idris',
    role: 'Director',
    division: 'Executive Leadership',
    image: WIX_IMAGES.about.directors.shalihin,
    bio: 'Leads corporate strategy, authority liaison, and client partnerships across Malaysia’s manufacturing, oil & gas, and infrastructure sectors.',
  },
  {
    name: 'Syukri Yusof',
    role: 'Technical Director',
    division: 'DOSH & Engineering Division',
    image: WIX_IMAGES.about.directors.syukri,
    bio: 'Directs DOSH MySKUD & MyKKP machinery certification, pressure vessel engineering, NDT integrity testing, and on-site calibration.',
  },
  {
    name: 'Adan Hodzic',
    role: 'International Relation Director',
    division: 'Training & Global Partnerships',
    image: WIX_IMAGES.about.directors.adan,
    bio: 'Drives international collaborations, HRD Corp curriculum quality, and Industry 4.0 AI safety adoption.',
  },
  {
    name: 'DOSH & Maintenance Division',
    role: 'Competent Inspection & Field Engineering',
    division: 'PMT / PMA / PMD Services',
    image: WIX_IMAGES.team.portraits[0],
    bio: 'Executes pre-inspection preparation, annual boiler and vessel servicing, crane load testing, and statutory MyKKP renewals.',
  },
  {
    name: 'Calibration & NDT Team',
    role: 'Instrumentation & Integrity Specialists',
    division: 'On-Site Calibration & Testing',
    image: WIX_IMAGES.team.portraits[1],
    bio: 'Performs traceable safety valve pop-testing, pressure gauge calibration, and Ultrasonic Thickness (UT) non-destructive testing.',
  },
  {
    name: 'Engineering & Fabrication Division',
    role: 'EPCC, Tanks & Steel Works',
    division: 'Semenyih Fabrication Yard',
    image: WIX_IMAGES.team.portraits[2],
    bio: 'Delivers custom storage tanks, structural steel platforms, piping spools, and turnkey mechanical installation projects.',
  },
  {
    name: 'Safety & AI Division',
    role: 'HAFYX 360 & Eyesite PPE Analytics',
    division: 'Digital OSH Intelligence',
    image: WIX_IMAGES.team.portraits[3],
    bio: 'Builds and deploys HAFYX HIRARC risk intelligence, OSH assessments (CHRA, NRA, ERA, LEV, IAQ), and real-time PPE AI detection.',
  },
  {
    name: 'Training Division',
    role: 'HRD Corp Accredited Trainers',
    division: 'Workforce Upskilling & Team Building',
    image: WIX_IMAGES.team.portraits[4],
    bio: 'Delivers practical safety, OSHC, HIRARC, emergency response, chemical handling, and team-building programmes nationwide.',
  },
  {
    name: 'HR, Admin & Client Operations',
    role: 'Coordinating HQ & Regional Branches',
    division: 'KL HQ • Penang • Johor',
    image: WIX_IMAGES.team.portraits[5],
    bio: 'Supports responsive client scheduling, OSHone portal onboarding, and multi-branch dispatch across Peninsular Malaysia.',
  },
];

export default function TeamPage() {
  return (
    <PublicShell>
      <section className="tm-page-banner">
        <img
          src={WIX_IMAGES.team.heroBanner}
          alt="Tijarah Mabrur engineering and safety team"
          className="tm-hero-bg"
        />
        <div className="tm-hero-overlay" />
        <div className="tm-container" style={{ position: 'relative', zIndex: 2 }}>
          <ScrollReveal>
            <div className="tm-eyebrow">
              <Users size={15} />
              <span>Our People &amp; Divisions</span>
            </div>
            <h1>Meet Our Team</h1>
            <p>
              Get to know our dedicated, goal-oriented engineering, DOSH compliance, training, and
              safety technology personnel serving clients nationwide.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <section className="tm-section">
        <div className="tm-container">
          <div className="tm-grid-3">
            {TEAM_MEMBERS.map((member, idx) => (
              <ScrollReveal key={member.name} delayMs={(idx % 3) * 70}>
                <article
                  className="tm-card"
                  style={{ height: '100%', padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
                >
                  <img
                    src={member.image}
                    alt={`${member.name} — ${member.role}`}
                    style={{
                      width: '100%',
                      height: 250,
                      objectFit: 'cover',
                      objectPosition: 'top',
                    }}
                  />
                  <div style={{ padding: 22, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div
                      className="tm-quicksand"
                      style={{ fontSize: 12, fontWeight: 700, color: 'var(--tm-blue)', textTransform: 'uppercase' }}
                    >
                      {member.division}
                    </div>
                    <h2 style={{ margin: '4px 0 2px', fontSize: 20, color: 'var(--tm-navy)' }}>
                      {member.name}
                    </h2>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#b45309', marginBottom: 10 }}>
                      {member.role}
                    </div>
                    <p style={{ margin: 0, fontSize: 15, color: 'var(--tm-muted)', lineHeight: 1.6 }}>
                      {member.bio}
                    </p>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Careers / Apply Today */}
      <section className="tm-section tm-section-alt">
        <div className="tm-container">
          <ScrollReveal>
            <div
              className="tm-card"
              style={{
                background: 'linear-gradient(135deg, #071c37 0%, #0a315e 100%)',
                color: '#ffffff',
                padding: 36,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 24,
              }}
            >
              <div style={{ maxWidth: 640 }}>
                <div className="tm-quicksand" style={{ color: '#fbbf24', fontWeight: 700, fontSize: 13 }}>
                  CAREERS AT TIJARAH MABRUR
                </div>
                <h2 style={{ margin: '6px 0 10px', fontSize: 28 }}>Apply Today</h2>
                <p style={{ margin: '0 0 14px', color: '#cfe0f5', lineHeight: 1.65 }}>
                  We welcome mechanical engineers, DOSH competent persons, NDT technicians, boilermen,
                  and OSH trainers to join our growing operations across Kuala Lumpur, Penang, Johor,
                  and Semenyih.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, fontSize: 15 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Mail size={16} color="#fbbf24" />
                    <span>{TMSB_CONTACT.email}</span>
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <Phone size={16} color="#fbbf24" />
                    <span>{TMSB_CONTACT.phoneOffice}</span>
                  </span>
                </div>
              </div>
              <Link href="/contact?service=Careers%20Application" className="tm-btn tm-btn-gold">
                <span>Contact Our HR Team</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </PublicShell>
  );
}
