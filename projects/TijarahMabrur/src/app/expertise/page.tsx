import Link from 'next/link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  BrainCircuit,
  Building,
  CheckCircle2,
  Cpu,
  Factory,
  Hammer,
  Layers,
} from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { ScrollReveal } from '@/components/public/ScrollReveal';
import { WIX_IMAGES } from '@/components/public/wix-media';

export const metadata: Metadata = {
  title: 'Our Expertise | Tijarah Mabrur',
  description:
    'Tijarah Mabrur expertise in Engineering, Procurement, Construction & Commissioning (EPCC), Safety & AI (Eyesite PPE & HAFYX 360), Tank Fabrication & Steel Works, and Industrial 3D Printing.',
};

const EPCC_CAPABILITIES = [
  {
    title: 'Engineering',
    intro: 'Our engineering services cover the design and technical development of industrial systems.',
    items: [
      'Mechanical engineering design',
      'Structural engineering support',
      'Pressure vessel and boiler engineering',
      'Piping and instrumentation design',
      'Engineering calculations and technical review',
    ],
    footer: 'All engineering works follow applicable industrial standards and regulatory requirements.',
  },
  {
    title: 'Procurement',
    intro: 'We support procurement of industrial equipment and engineering materials required for project implementation.',
    items: [
      'Pressure vessels and storage tanks',
      'Boilers and steam systems',
      'Lifting equipment and machinery',
      'Industrial instrumentation',
      'Mechanical and structural components',
    ],
    footer: 'Our procurement process ensures reliable supply and proper equipment specification.',
  },
  {
    title: 'Construction',
    intro: 'Our team manages construction and installation of industrial systems and facilities.',
    items: [
      'Machinery installation',
      'Steel structure fabrication and erection',
      'Industrial piping installation',
      'Mechanical equipment integration',
      'Plant modification and upgrade works',
    ],
    footer: 'All works are executed in accordance with industrial safety and engineering practices.',
  },
  {
    title: 'Commissioning',
    intro: 'We perform commissioning activities to verify that systems operate safely and effectively.',
    items: [
      'Mechanical completion inspection',
      'System functional testing',
      'Operational readiness verification',
      'System start-up support',
    ],
    footer: 'This ensures smooth transition from project completion to operational use.',
  },
];

const FABRICATION_PILLARS = [
  {
    title: 'Tank Fabrication',
    intro: 'Tank fabrication is one of our key focus areas. We fabricate tanks based on project specifications, operational needs and site requirements.',
    items: [
      'Mild Steel Storage Tanks',
      'Stainless Steel Tanks',
      'Vertical and Horizontal Tanks',
      'Process Tanks',
      'Skid Mounted Tank Systems',
      'Custom Fabricated Tanks',
      'Tank Base Frames and Supports',
      'Access Platforms and Ladders',
    ],
  },
  {
    title: 'Supporting Mechanical Works',
    intro: 'To complement fabrication projects, we provide supporting services ensuring seamless integration during installation or plant upgrades.',
    items: [
      'Piping Spool Fabrication',
      'Modification and Repair Works',
      'Structural Reinforcement',
      'Installation Support',
      'Site Rectification Works',
    ],
  },
  {
    title: 'Structural Steel Fabrication',
    intro: 'To support tank systems and plant requirements, we fabricate structural steel components improving safety and accessibility.',
    items: [
      'Steel Platforms',
      'Walkways and Catwalks',
      'Steel Stairs',
      'Handrails and Guardrails',
      'Equipment Support Frames',
      'Structural Support Systems',
    ],
  },
  {
    title: 'General Metal Fabrication',
    intro: 'We undertake custom metal works supporting mechanical systems, plant upgrades, and equipment installations.',
    items: [
      'Pipe Supports and Brackets',
      'Steel Base Frames',
      'Equipment Mounting Structures',
      'Sheet Metal Fabrication',
      'Ducting Fabrication',
      'Custom Metal Components',
    ],
  },
];

export default function ExpertisePage() {
  return (
    <PublicShell>
      <section className="tm-page-banner">
        <img
          src={WIX_IMAGES.expertise.epccHero}
          alt="EPCC Engineering and Industrial Solutions"
          className="tm-hero-bg"
        />
        <div className="tm-hero-overlay" />
        <div className="tm-container" style={{ position: 'relative', zIndex: 2 }}>
          <ScrollReveal>
            <div className="tm-eyebrow">
              <Cpu size={15} />
              <span>Engineering • AI Safety • Fabrication</span>
            </div>
            <h1>Our Expertise</h1>
            <p>
              Comprehensive EPCC project execution, AI-powered workplace safety intelligence, custom
              tank fabrication &amp; steel works, and industrial 3D printing across Malaysia.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
              <a href="#epcc" className="tm-btn tm-btn-outline-light">
                EPCC &amp; AI
              </a>
              <a href="#safety-ai" className="tm-btn tm-btn-outline-light">
                Safety &amp; AI
              </a>
              <a href="#fabrication" className="tm-btn tm-btn-outline-light">
                Fabrication &amp; Steel Works
              </a>
              <a href="#3d-printing" className="tm-btn tm-btn-outline-light">
                Industrial 3D Printing
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* EPCC & AI */}
      <section id="epcc" className="tm-section">
        <div className="tm-container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 32,
              alignItems: 'center',
              marginBottom: 32,
            }}
          >
            <ScrollReveal>
              <div className="tm-section-kicker">EPCC | AI</div>
              <h2 style={{ margin: '0 0 12px', fontSize: 30, color: 'var(--tm-navy)' }}>
                Engineering, Procurement, Construction &amp; Commissioning (EPCC)
              </h2>
              <p style={{ margin: '0 0 12px', color: 'var(--tm-muted)', lineHeight: 1.7 }}>
                Tijarah Mabrur (M) Sdn Bhd provides comprehensive Engineering, Procurement,
                Construction and Commissioning (EPCC) services for industrial facilities across
                Malaysia.
              </p>
              <p style={{ margin: '0 0 12px', color: 'var(--tm-muted)', lineHeight: 1.7 }}>
                Our engineering team supports industrial projects from design development to system
                commissioning, ensuring safe, reliable, and efficient project delivery. We serve
                industries including oil &amp; gas, manufacturing, utilities, petrochemical, and
                heavy industries.
              </p>
            </ScrollReveal>

            <ScrollReveal delayMs={90}>
              <img
                src={WIX_IMAGES.expertise.epccDiagram}
                alt="Tijarah Mabrur EPCC Execution Approach"
                style={{
                  width: '100%',
                  maxHeight: 340,
                  objectFit: 'contain',
                  background: '#ffffff',
                  borderRadius: 16,
                  border: '1px solid var(--tm-line)',
                  padding: 12,
                }}
              />
            </ScrollReveal>
          </div>

          <div className="tm-grid-2" style={{ marginBottom: 28 }}>
            {EPCC_CAPABILITIES.map((cap, idx) => (
              <ScrollReveal key={cap.title} delayMs={(idx % 2) * 70}>
                <div className="tm-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ margin: '0 0 8px', fontSize: 21, color: 'var(--tm-navy)' }}>
                    {cap.title}
                  </h3>
                  <p style={{ margin: '0 0 14px', fontSize: 15, color: 'var(--tm-muted)' }}>
                    {cap.intro}
                  </p>
                  <ul style={{ margin: '0 0 14px', padding: 0, listStyle: 'none', display: 'grid', gap: 7 }}>
                    {cap.items.map((item) => (
                      <li key={item} style={{ display: 'flex', gap: 8, fontSize: 15 }}>
                        <CheckCircle2 size={16} color="#1769ff" style={{ flexShrink: 0, marginTop: 4 }} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p style={{ margin: 'auto 0 0', fontSize: 14, color: 'var(--tm-muted)', fontStyle: 'italic' }}>
                    {cap.footer}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal>
            <div className="tm-card" style={{ background: 'var(--tm-navy)', color: '#ffffff' }}>
              <h3 style={{ margin: '0 0 16px', fontSize: 22 }}>Project Execution Approach</h3>
              <div className="tm-grid-4">
                {[
                  {
                    step: '1. Engineering Design',
                    desc: 'Technical development and project planning.',
                  },
                  {
                    step: '2. Procurement Coordination',
                    desc: 'Equipment sourcing and vendor management.',
                  },
                  {
                    step: '3. Construction & Installation',
                    desc: 'Site execution and system integration.',
                  },
                  {
                    step: '4. Commissioning & Handover',
                    desc: 'System testing and operational verification.',
                  },
                ].map((s) => (
                  <div
                    key={s.step}
                    style={{
                      padding: 16,
                      borderRadius: 12,
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.14)',
                    }}
                  >
                    <div style={{ fontWeight: 700, color: '#fbbf24', marginBottom: 6 }}>
                      {s.step}
                    </div>
                    <div style={{ fontSize: 14, color: '#dbe7f6' }}>{s.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Safety & AI */}
      <section id="safety-ai" className="tm-section tm-section-alt">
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
              <img
                src={WIX_IMAGES.expertise.safetyAiHero}
                alt="Safety and AI Monitoring Solutions"
                style={{
                  width: '100%',
                  height: 360,
                  objectFit: 'cover',
                  borderRadius: 16,
                  border: '1px solid var(--tm-line)',
                }}
              />
            </ScrollReveal>

            <ScrollReveal delayMs={90}>
              <div className="tm-section-kicker">Safety | AI</div>
              <h2 style={{ margin: '0 0 12px', fontSize: 30, color: 'var(--tm-navy)' }}>
                Safety &amp; AI — Eyesite PPE &amp; HAFYX 360
              </h2>
              <p style={{ margin: '0 0 12px', color: 'var(--tm-muted)', lineHeight: 1.7 }}>
                Enhancing workplace safety with advanced safety solutions and AI-powered monitoring
                systems. Tijarah Mabrur provides practical safety solutions designed to help
                organizations improve compliance, risk control, and operational safety performance.
              </p>
              <p style={{ margin: '0 0 18px', color: 'var(--tm-muted)', lineHeight: 1.7 }}>
                <strong>Introducing Eyesite PPE:</strong> A cloud-based safety platform for oil
                &amp; gas and industrial operations. Powered by AI video analytics, Eyesite monitors
                PPE compliance in real time — detecting missing helmets, vests, gloves, and more
                before incidents happen, with centralised monitoring and audit records.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <Link href="/portal" className="tm-btn tm-btn-gold">
                  <BrainCircuit size={16} />
                  <span>Explore HAFYX 360 in OSHone</span>
                </Link>
                <Link
                  href="/contact?service=Safety%20%26%20AI%20(Eyesite%20%2F%20HAFYX)"
                  className="tm-btn tm-btn-outline-dark"
                >
                  <span>Request Demo</span>
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Fabrication & Steel Works */}
      <section id="fabrication" className="tm-section">
        <div className="tm-container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 32,
              alignItems: 'center',
              marginBottom: 32,
            }}
          >
            <ScrollReveal>
              <div className="tm-section-kicker">Fabrication</div>
              <h2 style={{ margin: '0 0 12px', fontSize: 30, color: 'var(--tm-navy)' }}>
                Tank Fabrication &amp; Steel Works Solutions
              </h2>
              <p style={{ margin: '0 0 12px', color: 'var(--tm-muted)', lineHeight: 1.7 }}>
                Tijarah Mabrur provides reliable fabrication solutions for storage tanks, steel
                structures, piping supports, and general metal works for industrial and commercial
                applications at our Semenyih Fabrication Yard and client sites.
              </p>
              <p style={{ margin: 0, color: 'var(--tm-muted)', lineHeight: 1.7 }}>
                Our focus is on delivering quality workmanship, practical fabrication design, and
                dependable project execution to turn technical requirements into durable,
                functional fabricated products.
              </p>
            </ScrollReveal>

            <ScrollReveal delayMs={90}>
              <img
                src={WIX_IMAGES.expertise.fabricationHero}
                alt="Tank Fabrication and Structural Steel Works"
                style={{
                  width: '100%',
                  height: 300,
                  objectFit: 'cover',
                  borderRadius: 16,
                  border: '1px solid var(--tm-line)',
                }}
              />
            </ScrollReveal>
          </div>

          <div className="tm-grid-2" style={{ marginBottom: 28 }}>
            {FABRICATION_PILLARS.map((pillar, idx) => (
              <ScrollReveal key={pillar.title} delayMs={(idx % 2) * 70}>
                <div className="tm-card" style={{ height: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <Hammer size={20} color="#1769ff" />
                    <h3 style={{ margin: 0, fontSize: 20, color: 'var(--tm-navy)' }}>
                      {pillar.title}
                    </h3>
                  </div>
                  <p style={{ margin: '0 0 14px', fontSize: 15, color: 'var(--tm-muted)' }}>
                    {pillar.intro}
                  </p>
                  <ul
                    style={{
                      margin: 0,
                      padding: 0,
                      listStyle: 'none',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                      gap: 7,
                    }}
                  >
                    {pillar.items.map((item) => (
                      <li key={item} style={{ display: 'flex', gap: 8, fontSize: 14 }}>
                        <CheckCircle2 size={15} color="#16a34a" style={{ flexShrink: 0, marginTop: 3 }} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal>
            <div className="tm-grid-2">
              <div className="tm-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <Factory size={20} color="#1769ff" />
                  <h3 style={{ margin: 0, fontSize: 20, color: 'var(--tm-navy)' }}>
                    Industries We Support
                  </h3>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {[
                    'Industrial Facilities',
                    'Manufacturing Plants',
                    'Oil & Gas Supporting Works',
                    'Water Treatment Systems',
                    'Mechanical & Utility Systems',
                    'Commercial Engineering Projects',
                  ].map((ind) => (
                    <span
                      key={ind}
                      style={{
                        padding: '8px 12px',
                        borderRadius: 999,
                        background: 'var(--tm-blue-soft)',
                        color: 'var(--tm-navy)',
                        fontSize: 14,
                        fontWeight: 600,
                      }}
                    >
                      {ind}
                    </span>
                  ))}
                </div>
              </div>

              <div id="3d-printing" className="tm-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <Layers size={20} color="#1769ff" />
                  <h3 style={{ margin: 0, fontSize: 20, color: 'var(--tm-navy)' }}>
                    Industrial 3D Printing &amp; Reverse Engineering
                  </h3>
                </div>
                <p style={{ margin: '0 0 14px', fontSize: 15, color: 'var(--tm-muted)', lineHeight: 1.65 }}>
                  Rapid prototyping, custom industrial jigs/fixtures, and reverse engineering support
                  for legacy machinery components and DOSH MySKUD technical drawing documentation.
                </p>
                <Link
                  href="/contact?service=Fabrication%20%26%20EPCC"
                  className="tm-btn tm-btn-blue"
                >
                  <Building size={16} />
                  <span>Discuss Your Project</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </PublicShell>
  );
}
