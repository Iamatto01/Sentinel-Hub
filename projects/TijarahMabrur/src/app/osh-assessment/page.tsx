import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, CheckCircle2, ClipboardCheck, ShieldCheck } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { ScrollReveal } from '@/components/public/ScrollReveal';
import { WIX_IMAGES } from '@/components/public/wix-media';

export const metadata: Metadata = {
  title: 'OSH Assessment | Tijarah Mabrur',
  description:
    'Comprehensive DOSH-compliant Occupational Safety & Health Assessments: HIRARC, CHRA, NRA, ERA (Ergonomic Risk Assessment), LEV (Local Exhaust Ventilation), and IAQ (Indoor Air Quality).',
};

const ASSESSMENTS = [
  {
    id: 'hirarc',
    code: 'HIRARC',
    title: 'HAZARD IDENTIFICATION, RISK ASSESSMENT & RISK CONTROL',
    image: WIX_IMAGES.oshAssessment.hirarc,
    description:
      'HIRARC (Hazard Identification, Risk Assessment and Risk Control) is a systematic approach to identifying workplace hazards, assessing the associated risks, and determining appropriate control measures to prevent accidents, injuries, and occupational illnesses. Implementing HIRARC helps organizations create a safer working environment, enhance employees’ awareness of workplace risks, and ensure that preventive measures are planned and carried out effectively in accordance with occupational safety and health requirements.',
    highlights: [
      'Process & work-activity hazard identification (Physical, Chemical, Biological, Ergonomic, Psychosocial)',
      '5x5 Likelihood × Severity Risk Matrix scoring (RMN) and Hierarchy of Control (POP)',
      'Available digitally in the HAFYX 360 module inside OSHone Portal',
    ],
    cta: 'Request for HIRARC',
  },
  {
    id: 'chra',
    code: 'CHRA',
    title: 'CHEMICAL HAZARD RISK ASSESSMENT',
    image: WIX_IMAGES.oshAssessment.chra,
    description:
      'CHRA (Chemical Health Risk Assessment) is a systematic assessment conducted to identify, evaluate, and control health risks arising from the use, handling, storage, and exposure to hazardous chemicals in the workplace. It helps organizations determine the level of chemical exposure, identify appropriate control measures, and protect employees from potential occupational health effects. A well-conducted CHRA also supports effective chemical risk management and helps organizations meet workplace safety and health requirements.',
    highlights: [
      'Conducted in accordance with DOSH USECHH Regulations 2000',
      'SDS review, chemical register inventory, and inhalation/dermal exposure rating',
      'Actionable control recommendations, medical surveillance & exposure monitoring plan',
    ],
    cta: 'Request for CHRA',
  },
  {
    id: 'nra',
    code: 'NRA',
    title: 'NOISE RISK ASSESSMENT',
    image: WIX_IMAGES.oshAssessment.nra,
    description:
      'NRA (Noise Risk Assessment) is a systematic assessment carried out to identify and evaluate workplace noise exposure and determine the potential risks to employees’ hearing and health. The assessment helps organizations identify high-noise areas, measure exposure levels, evaluate existing control measures, and recommend suitable actions to reduce noise-related risks. A proper NRA supports better workplace noise management, protects employees from noise-induced hearing loss, and helps organizations comply with occupational safety and health requirements.',
    highlights: [
      'Aligned with Occupational Safety and Health (Noise Exposure) Regulations 2019',
      'Area sound level mapping and personal noise dosimetry measurements',
      'Hearing Conservation Programme (HCP) and PPE attenuation recommendations',
    ],
    cta: 'Request for NRA',
  },
  {
    id: 'era',
    code: 'ERA',
    title: 'ERGONOMIC RISK ASSESSMENT',
    image: WIX_IMAGES.homePhotos.maintenanceTeam,
    description:
      'ERA (Ergonomic Risk Assessment) evaluates physical and musculoskeletal risk factors in the workplace — including manual handling, awkward postures, forceful exertions, repetitive motion, and workstation design. Conducted in line with the DOSH Guidelines on Ergonomics Risk Assessment at Workplace (2017), our initial and advanced assessments help organizations prevent work-related musculoskeletal disorders (WMSDs), reduce fatigue, and improve workforce productivity.',
    highlights: [
      'Initial & Advanced Ergonomic Risk Assessment per DOSH 2017 Guidelines',
      'Task-level posture, lifting, push/pull, and workstation evaluation (RULA / REBA / NIOSH)',
      'Practical engineering, administrative, and workplace layout control measures',
    ],
    cta: 'Request for ERA',
  },
  {
    id: 'lev',
    code: 'LEV',
    title: 'LOCAL EXHAUST VENTILATION',
    image: WIX_IMAGES.homePhotos.doshInspection,
    description:
      'LEV (Local Exhaust Ventilation) examination and testing verifies that engineering control systems — hoods, ductwork, air cleaners, and exhaust fans — effectively capture and remove airborne chemical vapours, fumes, mists, and dusts at the source. Performed in compliance with USECHH Regulations 2000, our periodic LEV performance inspections measure capture velocity, face velocity, static pressure, and airflow to protect worker respiratory health.',
    highlights: [
      'Monthly inspection support & annual thorough examination by a Hygiene Technician II',
      'Pitot-tube duct velocity traverses, hood face/capture velocity & static pressure checks',
      'Smoke tube airflow visualization and compliance certification reporting',
    ],
    cta: 'Request for LEV',
  },
  {
    id: 'iaq',
    code: 'IAQ',
    title: 'INDOOR AIR QUALITY',
    image: WIX_IMAGES.homePhotos.industrialPlant,
    description:
      'IAQ (Indoor Air Quality) assessment measures indoor environmental parameters across offices, laboratories, cleanrooms, and enclosed workspaces to ensure clean, healthy, and comfortable air for occupants. Guided by the DOSH Industry Code of Practice on Indoor Air Quality (ICOP IAQ 2010), we evaluate thermal comfort, ventilation effectiveness, chemical contaminants, airborne particulates, and biological indicators to resolve sick-building symptoms.',
    highlights: [
      'Monitoring of CO₂, CO, TVOC, formaldehyde, ozone, PM2.5 / PM10 & airflow',
      'Thermal comfort profiling (temperature, relative humidity, air movement)',
      'HVAC maintenance & fresh-air intake improvement recommendations',
    ],
    cta: 'Request for IAQ',
  },
];

export default function OshAssessmentPage() {
  return (
    <PublicShell>
      <section className="tm-page-banner">
        <img
          src={WIX_IMAGES.oshAssessment.hirarc}
          alt="OSH Risk Assessment and workplace compliance"
          className="tm-hero-bg"
        />
        <div className="tm-hero-overlay" />
        <div className="tm-container" style={{ position: 'relative', zIndex: 2 }}>
          <ScrollReveal>
            <div className="tm-eyebrow">
              <ClipboardCheck size={15} />
              <span>DOSH Statutory OSH Assessments</span>
            </div>
            <h1>OSH Assessment Services</h1>
            <p>
              Comprehensive workplace health and safety risk assessments — HIRARC, CHRA, NRA, ERA,
              LEV, and IAQ — delivered by qualified practitioners across Malaysia.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
              {ASSESSMENTS.map((a) => (
                <a key={a.id} href={`#${a.id}`} className="tm-btn tm-btn-outline-light">
                  {a.code}
                </a>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="tm-section">
        <div className="tm-container" style={{ display: 'grid', gap: 28 }}>
          {ASSESSMENTS.map((item, idx) => (
            <ScrollReveal key={item.id} delayMs={(idx % 2) * 60}>
              <article
                id={item.id}
                className="tm-card"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                  gap: 28,
                  alignItems: 'center',
                }}
              >
                <div>
                  <img
                    src={item.image}
                    alt={`${item.code} — ${item.title}`}
                    style={{
                      width: '100%',
                      height: 280,
                      objectFit: 'cover',
                      borderRadius: 12,
                      border: '1px solid var(--tm-line)',
                    }}
                  />
                </div>

                <div>
                  <div
                    className="tm-quicksand"
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      color: 'var(--tm-blue)',
                      marginBottom: 4,
                    }}
                  >
                    {item.title}
                  </div>
                  <h2 style={{ margin: '0 0 12px', fontSize: 28, color: 'var(--tm-navy)' }}>
                    {item.code}
                  </h2>
                  <p style={{ margin: '0 0 16px', color: 'var(--tm-muted)', lineHeight: 1.7 }}>
                    {item.description}
                  </p>

                  <ul style={{ margin: '0 0 20px', padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
                    {item.highlights.map((h) => (
                      <li key={h} style={{ display: 'flex', gap: 8, fontSize: 15 }}>
                        <CheckCircle2 size={16} color="#16a34a" style={{ flexShrink: 0, marginTop: 4 }} />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                    <Link
                      href={`/contact?service=${encodeURIComponent(item.code)}`}
                      className="tm-btn tm-btn-gold"
                    >
                      <span>{item.cta}</span>
                      <ArrowRight size={16} />
                    </Link>
                    {item.code === 'HIRARC' && (
                      <Link href="/portal" className="tm-btn tm-btn-outline-dark">
                        <ShieldCheck size={16} />
                        <span>Open HAFYX 360 in OSHone</span>
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </PublicShell>
  );
}
