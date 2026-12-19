'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { WIX_EXACT } from './wix-exact-media';

type CoreTab =
  | 'dosh'
  | 'annual'
  | 'calibration'
  | 'contract'
  | 'hafyx'
  | 'cf-list';

type CfCategory = 'PMT' | 'PMA' | 'PMD';

type ExpertiseTab =
  | 'epcc'
  | 'fabrication'
  | 'printing3d'
  | 'safetyAi'
  | 'training'
  | 'maintenance';

type ServiceTab = 'cleaning' | 'ndt' | 'thirdparty' | 'manpower';

const CF_LIST_DATA: Record<
  CfCategory,
  { heading: string; intro: string; listTitle: string; items: string[]; notes: string[] }
> = {
  PMT: {
    heading: 'PMT Machinery List',
    intro:
      'PMT – Pressure Vessel/Pressure Equipment Certification. This category includes all pressure vessels operating with internal pressure.',
    listTitle: 'Mandatory PMT registration:',
    items: [
      'Air Receiver (Bejana Udara)',
      'Sterilizer/Autoclave',
      'Steam Boiler (Small boiler < 50hp)',
      'Hot Water Boiler/Heating Boiler',
      'Pressure Tank (Nitrogen, Oxygen, CO₂, Argon, etc.)',
      'Air Compressor (Receiver tank only, machine not required)',
      'Hydropneumatic Tank',
      'Expansion Tank (HVAC system)',
      'LPG Storage Vessel',
      'Ammonia Receiver/Refrigeration Pressure Vessel',
      'Heat Exchanger',
      'Evaporator & Condenser (refrigeration system with pressure shell)',
    ],
    notes: [
      'Small portable type tanks (<15 liters or certain low pressure) may be excluded.',
      'All pressure vessels require an Annual Inspection by a Competent Person (DOSH Registered Inspector).',
    ],
  },
  PMA: {
    heading: 'PMA Machinery List',
    intro:
      'PMA – Lifting Machinery Certificate. This category is specifically for machinery that lifts loads, people or goods.',
    listTitle: 'Mandatory registration of PMA:',
    items: [
      'Passenger Lift (Lif Penumpang)',
      'Goods Lift (Lif Barangan)',
      'Escalator & Travellator',
      'Tower Crane',
      'Mobile Crane',
      'Crawler Crane',
      'Overhead Crane / Gantry Crane',
      'Jib Crane',
      'Monorail Hoist',
      'Forklift – only if it is used to lift people (man basket)',
      'Scissor Lift / Boom Lift / Aerial Work Platform',
      'Construction Hoist / Material Hoist',
    ],
    notes: [
      'All PMAs require Annual Inspection by an Authorized Examiner (AE) and valid Certificate of Fitness displayed on the machine.',
    ],
  },
  PMD: {
    heading: 'PMD Machinery List',
    intro:
      'PMD – Certification of Steam Boilers & Unfired Pressure Boilers. PMD usually refers to a high-power boiler system.',
    listTitle: 'Mandatory PMD registration:',
    items: [
      'Steam Boiler (≥50 horsepower / high pressure boiler)',
      'Unfired Pressure Boiler',
      'Thermal Oil Heater (depending on design pressure)',
      'Waste Heat Boiler',
      'Package Boiler',
    ],
    notes: [
      'PMD requires a certified Boilerman and Steam Engineer according to boiler heating surface capacity.',
      'Periodic statutory inspection and renewal through DOSH MyKKP is mandatory.',
    ],
  },
};

export function OurCoreExact() {
  const [tab, setTab] = useState<CoreTab>('dosh');
  const [cfCat, setCfCat] = useState<CfCategory>('PMT');

  // Royal-blue Contract Sign Up form state
  const [companyName, setCompanyName] = useState('');
  const [address, setAddress] = useState('');
  const [contactName, setContactName] = useState('');
  const [position, setPosition] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [nextStep, setNextStep] = useState('Contact me as soon as possible');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  async function handleContractSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'contract_signup',
          companyName,
          address,
          contactName,
          position,
          phone,
          email,
          message: `[${nextStep}] ${message}`.trim(),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFeedback({ ok: false, text: json.error || 'Please check your details and try again.' });
        return;
      }
      setFeedback({ ok: true, text: 'Thank you! Our team will contact you shortly.' });
      setCompanyName('');
      setAddress('');
      setContactName('');
      setPosition('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch {
      setFeedback({ ok: false, text: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="our-core" className="wx-core-section">
      <div className="wx-wrap">
        <h2 className="wx-section-title">Our Core</h2>

        <div className="wx-tabs-bar" role="tablist" aria-label="Our Core services">
          {[
            { id: 'dosh', label: 'DOSH Statutory' },
            { id: 'annual', label: 'Annual Service' },
            { id: 'calibration', label: 'Calibration' },
            { id: 'contract', label: 'Service Contract' },
            { id: 'hafyx', label: 'HAFYX 360' },
            { id: 'cf-list', label: '• Machinery CF List' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`wx-tab-btn ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id as CoreTab)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 1. DOSH Statutory */}
        {tab === 'dosh' ? (
          <div key="dosh" className="wx-tab-panel">
            <h3 className="wx-core-heading">DOSH Statutory &amp; Compliance</h3>
            <div className="wx-photo-3">
              {WIX_EXACT.doshPhotos.map((src, i) => (
                <img key={src} src={src} alt={`DOSH statutory inspection ${i + 1}`} />
              ))}
            </div>
            <div className="wx-dosh-cols">
              <div>
                <h4>DOSH HEADQUARTERS</h4>
                <div className="wx-sub">MySKUD (PMT / PMA / PMD)</div>
                <ul>
                  <li>Design Approval - Pressure Vessel</li>
                  <li>Design Approval - Lifting Device</li>
                  <li>Design Approval - Boiler</li>
                  <li>Local &amp; Overseas Machinery</li>
                  <li>Reversed Engineering</li>
                  <li>PATT - Advanced NDT Inspection</li>
                  <li>SSI - Special Scheme Inspection</li>
                </ul>
                <div style={{ marginTop: 22 }}>
                  <Link href="/osh-assessment" className="wx-blue-btn">
                    Read More
                  </Link>
                </div>
              </div>
              <div>
                <h4>DOSH STATE</h4>
                <div className="wx-sub">MyKKP (PMT / PMA / PMD)</div>
                <ul>
                  <li>Workplace Notification</li>
                  <li>New Registration &amp; Relocation</li>
                  <li>Annual Machinery Renewal</li>
                  <li>Machinery Notification</li>
                  <li>Construction Site Notification</li>
                  <li>Pre-Inspection</li>
                  <li>DOSH Inspection (New &amp; Renewal)</li>
                  <li>3rd Party Inspection &amp; Verification</li>
                </ul>
              </div>
              <div>
                <h4>OSH DOCUMENTATION</h4>
                <div className="wx-sub">OSH ASSESSMENT</div>
                <ul>
                  <li>
                    <strong>HIRARC</strong> - Hazard Identification, Risk Assessment &amp; Risk
                    Control
                  </li>
                  <li>
                    <strong>CHRA</strong> - Chemical Hazard Risk Assessment
                  </li>
                  <li>
                    <strong>CEM</strong> - Chemical Exposure Monitoring
                  </li>
                  <li>
                    <strong>NRA</strong> - Noise Risk Assessment
                  </li>
                  <li>
                    <strong>ERA</strong> - Ergonomic Risk Assessment
                  </li>
                  <li>
                    <strong>LEV</strong> - Local Exhaust Ventilation
                  </li>
                  <li>
                    <strong>IAQ</strong> - Indoor Air Quality
                  </li>
                </ul>
              </div>
            </div>
          </div>
        ) : null}

        {/* 2. Annual Service */}
        {tab === 'annual' ? (
          <div key="annual" className="wx-tab-panel">
            <h3 className="wx-core-heading">Annual Services &amp; Maintenance</h3>
            <div className="wx-photo-3">
              {WIX_EXACT.annualServiceCards.map((card) => (
                <div key={card.title} className="wx-annual-card">
                  <img src={card.url} alt={card.title} />
                  <div className="wx-annual-caption">{card.title}</div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* 3. Calibration */}
        {tab === 'calibration' ? (
          <div key="calibration" className="wx-tab-panel">
            <h3 className="wx-core-heading">On Site Calibration</h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1.35fr) minmax(240px, 0.65fr)',
                gap: 36,
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'grid', gap: 28 }}>
                <div>
                  <h4 style={{ margin: '0 0 8px', color: '#1577f3', fontSize: 16 }}>
                    Safety Valve Calibration
                  </h4>
                  <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.75, color: '#334155' }}>
                    Safety valve calibration is the process of checking and adjusting a safety
                    valve to make sure it opens at the correct pressure. This helps protect
                    equipment from overpressure. The valve is tested using controlled air or water
                    pressure, and adjusted if needed to match the required set point. Calibration
                    also ensures the valve closes properly after releasing pressure. It is
                    important for safety and to meet standards like DOSH or ASME.
                  </p>
                </div>

                <div>
                  <h4 style={{ margin: '0 0 8px', color: '#1577f3', fontSize: 16 }}>
                    Pressure Gauge Calibration
                  </h4>
                  <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.75, color: '#334155' }}>
                    Pressure gauge calibration is the process of testing and adjusting a pressure
                    gauge to ensure it shows accurate readings. This is done by comparing the gauge
                    to a known standard using a pressure calibrator. If the reading is not correct,
                    the gauge is adjusted or noted for error. Calibration ensures the gauge gives
                    reliable results, which is important for safety, quality control, and
                    compliance with standards such as DOSH or ISO. Regular calibration helps
                    prevent equipment failure and ensures safe operation in pressure-related
                    systems.
                  </p>
                </div>

                <div>
                  <Link href="/maintenance" className="wx-blue-btn">
                    Read More
                  </Link>
                </div>
              </div>

              <div style={{ display: 'grid', gap: 28, justifyItems: 'center' }}>
                <img
                  src={WIX_EXACT.calibrationCutouts.safetyValve}
                  alt="Safety Valve Calibration"
                  style={{ maxHeight: 205, width: 'auto', objectFit: 'contain' }}
                />
                <img
                  src={WIX_EXACT.calibrationCutouts.pressureGauge}
                  alt="Pressure Gauge Calibration"
                  style={{ maxHeight: 190, width: 'auto', objectFit: 'contain' }}
                />
              </div>
            </div>
          </div>
        ) : null}

        {/* 4. Service Contract */}
        {tab === 'contract' ? (
          <div key="contract" id="contract-signup" className="wx-tab-panel">
            <h3 className="wx-core-heading">Service Contract</h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) minmax(300px, 470px)',
                gap: 42,
                alignItems: 'start',
              }}
            >
              <div style={{ fontSize: 14.5, lineHeight: 1.75, color: '#334155' }}>
                <div style={{ color: '#1577f3', fontWeight: 700, fontSize: 16 }}>
                  Machinery Maintenance Contract Services
                </div>
                <div style={{ fontWeight: 700, color: '#111827', marginBottom: 14 }}>
                  Stay Compliant. Stay Operational.
                </div>
                <p style={{ margin: '0 0 18px' }}>
                  We provide scheduled machinery maintenance and statutory compliance support to
                  keep your equipment safe, certified, and audit-ready.
                </p>

                <div style={{ color: '#1577f3', fontWeight: 700 }}>What We Cover:</div>
                <ul style={{ margin: '6px 0 18px', paddingLeft: 20 }}>
                  <li>Preventive servicing and inspections</li>
                  <li>PMT, PMA &amp; PMD compliance support</li>
                  <li>Safety checks, calibration &amp; reporting</li>
                  <li>DOSH inspection preparation</li>
                </ul>

                <div style={{ color: '#1577f3', fontWeight: 700 }}>Why Choose Us:</div>
                <ul style={{ margin: '6px 0 18px', paddingLeft: 20 }}>
                  <li>Fixed maintenance schedule</li>
                  <li>Reduced downtime and compliance risk</li>
                  <li>Professional, end-to-end support</li>
                </ul>

                <div style={{ color: '#1577f3', fontWeight: 700 }}>CTA:</div>
                <p style={{ margin: '4px 0 0' }}>
                  Sign up for a maintenance contract today.
                  <br />
                  Reliable machinery care, without operational disruption.
                </p>
              </div>

              <form className="wx-contract-card" onSubmit={handleContractSubmit}>
                <h3>CONTRACT SIGN UP</h3>

                <div className="wx-underline-field">
                  <label htmlFor="cs-company">Our Company Name</label>
                  <input
                    id="cs-company"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>

                <div className="wx-underline-field">
                  <label htmlFor="cs-address">Our Address</label>
                  <input
                    id="cs-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="wx-underline-field">
                    <label htmlFor="cs-name">My Name</label>
                    <input
                      id="cs-name"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                    />
                  </div>
                  <div className="wx-underline-field">
                    <label htmlFor="cs-pos">My Position</label>
                    <input
                      id="cs-pos"
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="wx-underline-field">
                    <label htmlFor="cs-phone">My Phone</label>
                    <input
                      id="cs-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="wx-underline-field">
                    <label htmlFor="cs-email">My Email</label>
                    <input
                      id="cs-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="wx-underline-field">
                  <label htmlFor="cs-next">What should we do next? *</label>
                  <select
                    id="cs-next"
                    value={nextStep}
                    onChange={(e) => setNextStep(e.target.value)}
                  >
                    <option value="Contact me as soon as possible">
                      Contact me as soon as possible
                    </option>
                    <option value="Send quotation & contract scope">
                      Send quotation &amp; contract scope
                    </option>
                    <option value="Schedule a site visit">Schedule a site visit</option>
                  </select>
                </div>

                <div className="wx-underline-field">
                  <label htmlFor="cs-msg">Any other message inquiry?</label>
                  <textarea
                    id="cs-msg"
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                {feedback ? (
                  <div
                    role="status"
                    style={{
                      padding: '10px 12px',
                      borderRadius: 6,
                      marginBottom: 8,
                      background: feedback.ok ? 'rgba(22,163,74,0.28)' : 'rgba(220,38,38,0.32)',
                      color: '#ffffff',
                      fontSize: 14,
                      fontWeight: 600,
                    }}
                  >
                    {feedback.text}
                  </div>
                ) : null}

                <button type="submit" disabled={submitting} className="wx-contract-submit">
                  {submitting ? 'Submitting...' : 'We Are Interested'}
                </button>
              </form>
            </div>
          </div>
        ) : null}

        {/* 5. HAFYX 360 */}
        {tab === 'hafyx' ? (
          <div key="hafyx" className="wx-tab-panel" style={{ minHeight: 220 }}>
            <h3 className="wx-core-heading">HAFYX 360 Ecosystem</h3>
            <p style={{ maxWidth: 680, fontSize: 15, lineHeight: 1.7, color: '#475569' }}>
              AI-powered Occupational Risk Intelligence for DOSH-aligned HIRARC assessments,
              5×5 risk matrices, Action Register tracking, 19-section Safe Work Procedures (SWP),
              and 3-stage approvals inside OSHone.
            </p>
            <div style={{ marginTop: 20 }}>
              <Link href="/portal/hafyx" className="wx-blue-btn">
                Open HAFYX 360 Workspace
              </Link>
            </div>
          </div>
        ) : null}

        {/* 6. Machinery CF List */}
        {tab === 'cf-list' ? (
          <div key="cf-list" className="wx-tab-panel">
            <h3 className="wx-core-heading">Machinery Need for DOSH Registration</h3>

            <div className="wx-cf-pills" role="tablist" aria-label="CF categories">
              {(['PMT', 'PMA', 'PMD'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={cfCat === c}
                  className={`wx-cf-pill ${cfCat === c ? 'active' : ''}`}
                  onClick={() => setCfCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>

            <div key={cfCat} className="wx-flip-panel" style={{ maxWidth: 740 }}>
              <h4 style={{ margin: '0 0 10px', fontSize: 22, color: '#1577f3' }}>
                {CF_LIST_DATA[cfCat].heading}
              </h4>
              <p style={{ margin: '0 0 18px', fontSize: 14.5, lineHeight: 1.7, color: '#334155' }}>
                {CF_LIST_DATA[cfCat].intro}
              </p>

              <div style={{ fontWeight: 700, color: '#1577f3', fontSize: 15, marginBottom: 8 }}>
                {CF_LIST_DATA[cfCat].listTitle}
              </div>
              <ol
                style={{
                  margin: '0 0 20px',
                  paddingLeft: 20,
                  fontSize: 14.5,
                  lineHeight: 1.8,
                  color: '#334155',
                }}
              >
                {CF_LIST_DATA[cfCat].items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>

              <div style={{ fontWeight: 700, color: '#1577f3', fontSize: 15, marginBottom: 6 }}>
                Important notes:
              </div>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.7, color: '#475569' }}>
                {CF_LIST_DATA[cfCat].notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

const EXPERTISE_ITEMS: Record<
  ExpertiseTab,
  {
    tabLabel: string;
    heading: string;
    subHeading: string;
    body: string;
    href: string;
    image: string;
  }
> = {
  epcc: {
    tabLabel: 'EPCC I Ai',
    heading: 'EPCC',
    subHeading: 'Engineering Procurement Construction Commissioning & AI',
    body: 'Tijarah Mabrur Sdn Bhd provides complete EPCC (Engineering, Procurement, Construction, and Commissioning) services, managing projects from design and engineering through procurement, construction, and final commissioning. We ensure safe, high-quality, and timely project delivery, offering clients a single, reliable partner from start to finish.',
    href: '/expertise',
    image: WIX_EXACT.expertisePhotos.epcc,
  },
  fabrication: {
    tabLabel: 'Fabrication',
    heading: 'FABRICATION',
    subHeading: 'Steel & Hot Works Fabrication',
    body: 'Tijarah Mabrur Sdn Bhd provides fabrication services covering steel works and hot works fabrication for industrial and commercial applications. Our capabilities include cutting, welding, forming, and assembly of structural steel and metal components in compliance with approved drawings and safety standards. With a strong focus on workmanship, safety compliance, and quality control, we deliver durable fabrication solutions that meet project specifications and site requirements.',
    href: '/expertise',
    image: WIX_EXACT.expertisePhotos.fabrication,
  },
  printing3d: {
    tabLabel: 'Industrial 3D Printing',
    heading: 'INDUSTRIAL',
    subHeading: '3D Printing',
    body: 'Transform your ideas into reality with our industrial 3D printing services. From rapid prototyping and complex engineering components to functional parts and custom manufacturing solutions, we deliver precision, quality, and innovation in every layer. Reduce production lead times, overcome traditional manufacturing limitations, and bring your designs to life with greater flexibility. Whether you are developing the next breakthrough product or optimizing your industrial operations, we do not just print parts — we engineer possibilities.',
    href: '/expertise',
    image: WIX_EXACT.expertisePhotos.printing3d,
  },
  safetyAi: {
    tabLabel: 'Safety I Ai',
    heading: 'SAFETY & AI',
    subHeading: 'Personal Protective Equipment & AI Detection',
    body: 'Eyesite AI-powered workplace safety monitoring detects PPE compliance, restricted-zone entry, and unsafe acts in real time across industrial plants and construction sites, integrating directly with your OSH governance workflows.',
    href: '/expertise',
    image: WIX_EXACT.expertisePhotos.safetyAi,
  },
  training: {
    tabLabel: 'Training I Team Building',
    heading: 'TRAINING',
    subHeading: 'Worldclass Strategic Knowledges & Team Building',
    body: 'Tijarah Mabrur Sdn Bhd is an HRD Corporation registered training provider delivering practical technical, safety, and corporate training. Our programs are led by industry practitioners and include HRDC-claimable courses, customized modules, and impactful team-building activities. We help organisations develop capable, confident, and high-performing teams ready for real workplace challenges.',
    href: '/training',
    image: WIX_EXACT.expertisePhotos.training,
  },
  maintenance: {
    tabLabel: 'Maintenance',
    heading: 'MAINTENANCE',
    subHeading: 'Building & Asset Maintenance',
    body: 'At Tijarah Mabrur, we deliver reliable building and asset maintenance solutions designed to keep your operations running safely, efficiently, and without interruption. From preventive maintenance and inspections to repair works, mechanical systems, facility upkeep, and industrial asset support, our team is committed to protecting the value, performance, and lifespan of your facilities. With a strong focus on quality, safety, and fast response, TMSB provides trusted maintenance services tailored to commercial, industrial, and operational environments.',
    href: '/maintenance',
    image: WIX_EXACT.expertisePhotos.maintenance,
  },
};

export function OurExpertiseExact() {
  const [tab, setTab] = useState<ExpertiseTab>('epcc');
  const item = EXPERTISE_ITEMS[tab];

  return (
    <section id="our-expertise" className="wx-expertise-section">
      <div className="wx-wrap">
        <h2 className="wx-section-title">Our Expertise</h2>

        <div className="wx-tabs-bar" role="tablist" aria-label="Our Expertise">
          {(Object.keys(EXPERTISE_ITEMS) as ExpertiseTab[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              className={`wx-tab-btn ${tab === key ? 'active' : ''}`}
              onClick={() => setTab(key)}
            >
              {EXPERTISE_ITEMS[key].tabLabel}
            </button>
          ))}
        </div>

        <div key={tab} className="wx-expertise-grid">
          <div className="wx-tab-panel">
            <h3 style={{ margin: '0 0 14px', lineHeight: 1.15 }}>
              <span style={{ fontSize: 30, fontWeight: 800, color: '#1577f3' }}>
                {item.heading}{' '}
              </span>
              <span style={{ fontSize: 17, fontWeight: 500, color: '#3b82f6' }}>
                {item.subHeading}
              </span>
            </h3>
            <p style={{ margin: '0 0 26px', fontSize: 14.5, lineHeight: 1.75, color: '#475569' }}>
              {item.body}
            </p>
            <Link href={item.href} className="wx-blue-btn">
              Read More
            </Link>
          </div>

          <div className="wx-expertise-photo-card wx-slide-photo">
            <video
              key={tab}
              autoPlay
              muted
              loop
              playsInline
              poster={item.image}
              style={{ width: '100%', height: 360, objectFit: 'cover', display: 'block' }}
            >
              <source src={WIX_EXACT.expertiseVideos[tab]} type="video/mp4" />
            </video>
          </div>
        </div>
      </div>
    </section>
  );
}

export function OurServiceExact() {
  const [tab, setTab] = useState<ServiceTab>('cleaning');

  return (
    <section id="our-service" className="wx-service-section">
      <div className="wx-wrap">
        <h2 className="wx-section-title">Our Service</h2>

        <div className="wx-tabs-bar" role="tablist" aria-label="Our Service">
          {[
            { id: 'cleaning', label: 'Cleaning Service' },
            { id: 'ndt', label: 'NDT I Integrity Test' },
            { id: 'thirdparty', label: '3rd Party' },
            { id: 'manpower', label: 'Competent Manpower' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`wx-tab-btn ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id as ServiceTab)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'cleaning' ? (
          <div key="cleaning" className="wx-tab-panel">
            <h3 className="wx-core-heading">CLEANING SERVICES</h3>
            <div className="wx-split-grid">
              {[
                {
                  title: 'MANUAL',
                  sub: 'Manual Cleaning',
                  desc: 'Competent person with valid certification & highly task oriented.',
                  img: WIX_EXACT.cleaningPhotos.manual,
                },
                {
                  title: 'SUPERSTEAM',
                  sub: 'SuperSteam [VAPOR]',
                  desc: 'Supersteam vaporized high temperature cleaning for industries.',
                  img: WIX_EXACT.cleaningPhotos.supersteam,
                },
                {
                  title: 'HPWJ',
                  sub: 'High Pressure Water Jet',
                  desc: 'Industrial high pressure cleaning up to 1000 bar for heavy industry.',
                  img: WIX_EXACT.cleaningPhotos.hpwj,
                },
                {
                  title: 'DRY ICED',
                  sub: 'Dry Ice Cleaning',
                  desc: 'Extraordinary satisfaction cleaning with no waste behind.',
                  img: WIX_EXACT.cleaningPhotos.dryIced,
                },
              ].map((c) => (
                <article key={c.title} className="wx-split-card">
                  <div className="wx-split-body">
                    <div>
                      <h4>{c.title}</h4>
                      <div className="wx-split-sub">{c.sub}</div>
                    </div>
                    <p>{c.desc}</p>
                  </div>
                  <img src={c.img} alt={c.sub} className="wx-split-img" />
                </article>
              ))}
            </div>
          </div>
        ) : null}

        {tab === 'ndt' ? (
          <div key="ndt" className="wx-tab-panel">
            <h3 className="wx-core-heading">NDT &amp; INTEGRITY TEST</h3>
            <div className="wx-split-grid">
              <article className="wx-split-card">
                <div className="wx-split-body">
                  <div>
                    <h4>NDT</h4>
                    <div className="wx-split-sub">Non-Destructive Testing (NDT)</div>
                  </div>
                  <ul>
                    <li>Ultrasonic Thickness (UT)</li>
                    <li>Visual Test (VT)</li>
                    <li>Magnetic Particle (MPI)</li>
                    <li>Penetrant Test (PT)</li>
                  </ul>
                </div>
                <img src={WIX_EXACT.servicePhotos.ndt} alt="NDT Testing" className="wx-split-img" />
              </article>

              <article className="wx-split-card">
                <div className="wx-split-body">
                  <div>
                    <h4>ADVANCED NDT</h4>
                    <div className="wx-split-sub">Advanced Non-Destructive Testing</div>
                  </div>
                  <ul>
                    <li>Phase Array Ultrasonic (PAUT)</li>
                    <li>Eddy Current (ECT)</li>
                    <li>Time of Flight Diffraction (TOFD)</li>
                    <li>Digital Radiographic (DRT)</li>
                  </ul>
                </div>
                <img
                  src={WIX_EXACT.servicePhotos.advancedNdt}
                  alt="Advanced NDT"
                  className="wx-split-img"
                />
              </article>

              <article className="wx-split-card">
                <div className="wx-split-body">
                  <div>
                    <h4>INTEGRITY TEST</h4>
                    <div className="wx-split-sub">Function &amp; Performance Test On Site</div>
                  </div>
                  <ul>
                    <li>Hydrostatic Test (HT)</li>
                    <li>Pneumatic Test</li>
                    <li>Vacuum Test</li>
                    <li>Leak Test</li>
                  </ul>
                </div>
                <img
                  src={WIX_EXACT.servicePhotos.integrity}
                  alt="Integrity Test"
                  className="wx-split-img"
                />
              </article>
            </div>
          </div>
        ) : null}

        {tab === 'thirdparty' ? (
          <div key="thirdparty" className="wx-tab-panel">
            <h3 className="wx-core-heading">3RD PARTY VERIFICATION</h3>
            <div className="wx-expertise-grid">
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.8, color: '#334155' }}>
                <strong style={{ color: '#1577f3' }}>SIRIM QAS International Sdn Bhd</strong>{' '}
                serves as our official third-party inspection and certification body, renowned for
                its technical competence, impartiality, and adherence to national and international
                standards. As a DOSH-accredited agency in Malaysia, SIRIM QAS plays a vital role in
                statutory pressure vessel inspection, boiler certification, non-destructive testing
                (NDT), and compliance audits. Their involvement ensures all inspected equipment and
                systems comply with applicable safety, regulatory, and quality requirements,
                providing assurance to our clients in meeting statutory obligations.
              </p>
              <div
                className="wx-slide-photo"
                style={{
                  borderRadius: 14,
                  overflow: 'hidden',
                  boxShadow: '0 22px 46px rgba(15, 23, 42, 0.28)',
                  background: '#ffffff',
                }}
              >
                <img
                  src={WIX_EXACT.servicePhotos.sirim50}
                  alt="SIRIM QAS International 50th Anniversary"
                  style={{ width: '100%', height: 280, objectFit: 'cover', display: 'block' }}
                />
              </div>
            </div>
          </div>
        ) : null}

        {tab === 'manpower' ? (
          <div key="manpower" className="wx-tab-panel">
            <h3 className="wx-core-heading">COMPETENT MANPOWER</h3>
            <div className="wx-expertise-grid">
              <div>
                <ul
                  style={{
                    margin: '0 0 26px',
                    paddingLeft: 20,
                    fontSize: 15,
                    lineHeight: 1.85,
                    color: '#334155',
                  }}
                >
                  <li>Oil &amp; Gas Safety Passport Holder (OGSP)</li>
                  <li>Safety &amp; Health Officer (SHO)</li>
                  <li>Boilerman / Steam Engineer</li>
                  <li>Lifting Supervisor / Rigger</li>
                  <li>Scaffolding Supervisor / Inspector</li>
                  <li>Confined Space Supervisor</li>
                  <li>First Aider (Certified)</li>
                  <li>Certified Welder</li>
                  <li>OSHC - Occupational Safety &amp; Health Coordinator</li>
                </ul>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                  <Link href="/maintenance" className="wx-blue-btn">
                    Read More
                  </Link>
                  <Link href="/contact" className="wx-gray-btn">
                    Joining us
                  </Link>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <img
                  src={WIX_EXACT.servicePhotos.manpower}
                  alt="Competent Manpower"
                  style={{ maxHeight: 370, width: 'auto', objectFit: 'contain' }}
                />
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
