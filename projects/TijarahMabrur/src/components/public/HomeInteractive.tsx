'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  Cog,
  FileCheck2,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { WIX_IMAGES } from './wix-media';

type CoreTabKey =
  | 'dosh'
  | 'annual'
  | 'calibration'
  | 'contract'
  | 'hafyx'
  | 'cf-list';

type MachineCategoryKey = 'PMT' | 'PMA' | 'PMD';

const CORE_TABS: Array<{
  key: CoreTabKey;
  label: string;
  title: string;
  subtitle: string;
  image: string;
  ctaLabel: string;
  ctaHref: string;
  columns: Array<{ heading: string; items: string[] }>;
}> = [
  {
    key: 'dosh',
    label: 'DOSH Statutory',
    title: 'DOSH Statutory & Compliance',
    subtitle:
      'End-to-end support across DOSH Headquarters (MySKUD) and DOSH State (MyKKP) for design approvals, statutory registration, pre-inspections, and OSH documentation.',
    image: WIX_IMAGES.homePhotos.doshInspection,
    ctaLabel: 'Request DOSH Support',
    ctaHref: '/contact?service=DOSH%20Statutory',
    columns: [
      {
        heading: 'DOSH Headquarters — MySKUD (PMT | PMA | PMD)',
        items: [
          'Design Approval — Pressure Vessel',
          'Design Approval — Lifting Device',
          'Design Approval — Boiler',
          'Local & Overseas Machinery',
          'New & Used Machinery',
          'Reverse Engineering',
          'PSTT — Advanced NDT Inspection',
          'SSI — Special Scheme Inspection',
        ],
      },
      {
        heading: 'DOSH State — MyKKP (PMT | PMA | PMD)',
        items: [
          'Workplace Notification',
          'New Registration & Relocation',
          'Annual Machinery Renewal',
          'Machinery & Construction Site Notification',
          'Pre-inspection & DOSH Inspection (New & Renewal)',
          '3rd Party Inspection & Verification',
          'OSH Documentation & Assessments (HIRARC, CHRA, NRA, ERA, LEV, IAQ)',
        ],
      },
    ],
  },
  {
    key: 'annual',
    label: 'Annual Service',
    title: 'Annual Services & Maintenance',
    subtitle:
      'Scheduled annual servicing and statutory preparation for Pressure Vessels (PMT), Hoists & Cranes (PMA), and Steam Boilers (PMD) to keep your plant audit-ready.',
    image: WIX_IMAGES.homePhotos.annualService,
    ctaLabel: 'Explore Maintenance Services',
    ctaHref: '/maintenance',
    columns: [
      {
        heading: 'Pressure Vessel (PMT) & Boiler (PMD)',
        items: [
          'Visual inspection of vessel & boiler external condition',
          'Internal cleaning of vessel, furnace & boiler tubes',
          'Safety valve & pressure gauge on-site calibration',
          'Inspection of burner system, controls & parts replacement',
          'Ultrasonic Thickness Test (UT) & Non-Destructive Testing (NDT)',
          'Comprehensive technical & statutory reporting',
        ],
      },
      {
        heading: 'Hoist & Crane (PMA)',
        items: [
          'Visual inspection of hoisting machine structure',
          'Inspection of wire rope, hook, and sheave condition',
          'Checking of motor, brake system, and limit switches',
          'Lubrication of moving parts & parts replacement',
          'Load test (if required) and Authorized Examiner preparation',
          'Complete inspection & maintenance reporting',
        ],
      },
    ],
  },
  {
    key: 'calibration',
    label: 'Calibration',
    title: 'On-Site Safety Valve & Pressure Gauge Calibration',
    subtitle:
      'Accurate on-site testing and adjustment using controlled air or water pressure and traceable reference calibrators to meet DOSH, ASME, and ISO standards.',
    image: WIX_IMAGES.homePhotos.calibrationRig,
    ctaLabel: 'View Calibration Details',
    ctaHref: '#on-site-calibration',
    columns: [
      {
        heading: 'Safety Valve Calibration',
        items: [
          'Controlled air or water pressure pop-testing',
          'Set-pressure verification & adjustment to design point',
          'Reseat / blowdown closing verification',
          'Prevents equipment overpressure & supports DOSH / ASME compliance',
        ],
      },
      {
        heading: 'Pressure Gauge Calibration',
        items: [
          'Comparison against known traceable reference standard',
          'Accuracy verification, zeroing & error documentation',
          'DOSH & ISO quality control compliance',
          'Prevents instrumentation drift & process safety failure',
        ],
      },
    ],
  },
  {
    key: 'contract',
    label: 'Service Contract',
    title: 'Machinery Maintenance Contract Services',
    subtitle:
      'Stay Compliant. Stay Operational. Fixed-schedule preventive maintenance and DOSH compliance support without operational disruption.',
    image: WIX_IMAGES.homePhotos.maintenanceTeam,
    ctaLabel: 'Sign Up for Contract',
    ctaHref: '#contract-signup',
    columns: [
      {
        heading: 'What We Cover',
        items: [
          'Preventive servicing and scheduled inspections',
          'PMT, PMA & PMD statutory compliance support',
          'Safety checks, calibration & digital reporting',
          'DOSH pre-inspection and renewal preparation',
        ],
      },
      {
        heading: 'Why Choose Us',
        items: [
          'Fixed maintenance schedule year-round',
          'Reduced unplanned downtime and compliance risk',
          'Professional, end-to-end engineering support',
          'Full visibility in the OSHone Client Portal',
        ],
      },
    ],
  },
  {
    key: 'hafyx',
    label: 'HAFYX 360',
    title: 'HAFYX 360 Ecosystem & OSHone Portal',
    subtitle:
      'AI-powered Occupational Risk Intelligence and digital safety workflows — bringing HIRARC, Safe Work Procedures, Eyesite PPE AI, and CF tracking into one platform.',
    image: WIX_IMAGES.homePhotos.eyesiteFeature,
    ctaLabel: 'Enter OSHone Portal',
    ctaHref: '/portal',
    columns: [
      {
        heading: 'HAFYX Risk Intelligence',
        items: [
          'Guided 7-step DOSH HIRARC (2008 / 2024) assessment builder',
          'Automated 5x5 Risk Matrix (RMN) & Hierarchy of Control (POP)',
          '3-stage Assessor -> Reviewer -> Approver sign-off workflow',
          'Safe Work Procedure (SWP) generation & printable reports',
        ],
      },
      {
        heading: 'Eyesite PPE & Portal Integration',
        items: [
          'AI video analytics detecting missing helmets, vests, and gloves',
          'Centralized machinery CF expiry alerts (90/60/30 days)',
          'Digital Service Reports & On-Site Calibration Certificates',
          'Multi-site client access via OSHone Portal',
        ],
      },
    ],
  },
  {
    key: 'cf-list',
    label: 'Machinery CF List',
    title: 'Machinery Need for DOSH Registration (CF)',
    subtitle:
      'Quick reference guide to mandatory PMT (Pressure Vessels), PMA (Lifting Machinery), and PMD (Steam Boilers) requiring DOSH Certificate of Fitness.',
    image: WIX_IMAGES.homePhotos.machineryPmt,
    ctaLabel: 'Open Full Machinery CF List',
    ctaHref: '#machinery-cf-list',
    columns: [
      {
        heading: 'Categories Covered',
        items: [
          'PMT — Pressure Vessel / Pressure Equipment Certification',
          'PMA — Lifting Machinery Certificate',
          'PMD — Steam Boilers & Unfired Pressure Boilers',
        ],
      },
      {
        heading: 'Compliance Essentials',
        items: [
          'Design approval via MySKUD before fabrication/import',
          'Registration & annual renewal via MyKKP',
          'Certificate of Fitness displayed on active machinery',
        ],
      },
    ],
  },
];

const MACHINERY_LISTS: Record<
  MachineCategoryKey,
  {
    heading: string;
    subtitle: string;
    intro: string;
    image: string;
    items: string[];
    notes: string[];
  }
> = {
  PMT: {
    heading: 'PMT Machinery List',
    subtitle: 'PMT – Pressure Vessel / Pressure Equipment Certification',
    intro: 'This category includes all pressure vessels operating with internal pressure.',
    image: WIX_IMAGES.homePhotos.machineryPmt,
    items: [
      'Air Receiver (Bejana Udara)',
      'Sterilizer / Autoclave',
      'Steam Boiler (Small boiler < 50 HP)',
      'Hot Water Boiler / Heating Boiler',
      'Pressure Tank (Nitrogen, Oxygen, CO₂, Argon, etc.)',
      'Air Compressor (Receiver tank only, machine not required)',
      'Hydropneumatic Tank',
      'Expansion Tank (HVAC system)',
      'LPG Storage Vessel',
      'Ammonia Receiver / Refrigeration Pressure Vessel',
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
    subtitle: 'PMA – Lifting Machinery Certificate',
    intro: 'This category is specifically for machinery that lifts loads, people, or goods.',
    image: WIX_IMAGES.homePhotos.machineryPma,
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
      'All PMAs need Annual Inspection by an Authorized Examiner (AE) and the certificate displayed on the machine.',
    ],
  },
  PMD: {
    heading: 'PMD Machinery List',
    subtitle: 'PMD – Certification of Steam Boilers & Unfired Pressure Boilers',
    intro: 'PMD usually refers to a high-power boiler system.',
    image: WIX_IMAGES.homePhotos.machineryPmd,
    items: [
      'Steam Boiler (≥50 horsepower / high pressure boiler)',
      'Unfired Pressure Boiler',
      'Thermal Oil Heater (depending on design pressure)',
      'Waste Heat Boiler',
      'Package Boiler',
    ],
    notes: [
      'PMD requires a certified Boilerman and a Steam Engineer according to the boiler capacity.',
      'Periodic inspections are carried out by the DOSH Boiler Inspector (DOSH / JKKP).',
    ],
  },
};

export function OurCoreTabs() {
  const [activeKey, setActiveKey] = useState<CoreTabKey>('dosh');
  const active = CORE_TABS.find((t) => t.key === activeKey) ?? CORE_TABS[0];

  const getTabIcon = (key: CoreTabKey) => {
    switch (key) {
      case 'dosh':
        return <ShieldCheck size={16} />;
      case 'annual':
        return <Wrench size={16} />;
      case 'calibration':
        return <Activity size={16} />;
      case 'contract':
        return <FileCheck2 size={16} />;
      case 'hafyx':
        return <BrainCircuit size={16} />;
      case 'cf-list':
        return <Cog size={16} />;
    }
  };

  return (
    <div>
      <div className="tm-tabs" role="tablist" aria-label="Our Core Capabilities">
        {CORE_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeKey === tab.key}
            className={`tm-tab-btn ${activeKey === tab.key ? 'active' : ''}`}
            onClick={() => setActiveKey(tab.key)}
          >
            {getTabIcon(tab.key)}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div
        className="tm-card"
        role="tabpanel"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 28,
          alignItems: 'center',
        }}
      >
        <div>
          <h3 style={{ margin: '0 0 10px', fontSize: 26, color: 'var(--tm-navy)' }}>
            {active.title}
          </h3>
          <p style={{ margin: '0 0 20px', color: 'var(--tm-muted)', fontSize: 16, lineHeight: 1.65 }}>
            {active.subtitle}
          </p>

          <div className="tm-grid-2" style={{ gap: 18 }}>
            {active.columns.map((col) => (
              <div
                key={col.heading}
                style={{
                  background: 'var(--tm-bg)',
                  border: '1px solid var(--tm-line)',
                  borderRadius: 12,
                  padding: 16,
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-poppins), sans-serif',
                    fontSize: 14,
                    fontWeight: 700,
                    color: 'var(--tm-navy)',
                    marginBottom: 10,
                  }}
                >
                  {col.heading}
                </div>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 7 }}>
                  {col.items.map((item) => (
                    <li
                      key={item}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 8,
                        fontSize: 14,
                        color: 'var(--tm-text)',
                      }}
                    >
                      <CheckCircle2
                        size={16}
                        color="#1769ff"
                        style={{ flexShrink: 0, marginTop: 3 }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 22 }}>
            <Link href={active.ctaHref} className="tm-btn tm-btn-blue">
              <span>{active.ctaLabel}</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        <div>
          <img
            src={active.image}
            alt={active.title}
            style={{
              width: '100%',
              height: 360,
              objectFit: 'cover',
              borderRadius: 14,
              border: '1px solid var(--tm-line)',
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function MachineryCfTabs() {
  const [category, setCategory] = useState<MachineCategoryKey>('PMT');
  const current = MACHINERY_LISTS[category];

  return (
    <div>
      <div className="tm-tabs" role="tablist" aria-label="DOSH Machinery Categories">
        {(['PMT', 'PMA', 'PMD'] as MachineCategoryKey[]).map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={category === cat}
            className={`tm-tab-btn ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            <ClipboardCheck size={16} />
            <span>{cat}</span>
          </button>
        ))}
      </div>

      <div
        className="tm-card"
        role="tabpanel"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 28,
          alignItems: 'start',
        }}
      >
        <div>
          <div className="tm-section-kicker" style={{ marginBottom: 4 }}>
            {current.heading}
          </div>
          <h3 style={{ margin: '0 0 8px', fontSize: 24, color: 'var(--tm-navy)' }}>
            {current.subtitle}
          </h3>
          <p style={{ margin: '0 0 18px', color: 'var(--tm-muted)', fontSize: 16 }}>
            {current.intro}
          </p>

          <div
            style={{
              fontWeight: 700,
              fontSize: 15,
              color: 'var(--tm-navy)',
              marginBottom: 10,
            }}
          >
            Mandatory {category} registration:
          </div>

          <ul
            style={{
              margin: '0 0 18px',
              padding: 0,
              listStyle: 'none',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 8,
            }}
          >
            {current.items.map((item) => (
              <li
                key={item}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  padding: '8px 10px',
                  background: 'var(--tm-bg)',
                  borderRadius: 8,
                  fontSize: 14,
                  border: '1px solid var(--tm-line)',
                }}
              >
                <CheckCircle2 size={16} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: '#fffbeb',
              border: '1px solid #fde68a',
              color: '#78350f',
              fontSize: 14,
              display: 'grid',
              gap: 6,
            }}
          >
            <strong>Important Notes:</strong>
            {current.notes.map((n) => (
              <div key={n}>• {n}</div>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gap: 16 }}>
          <img
            src={current.image}
            alt={current.heading}
            style={{
              width: '100%',
              height: 300,
              objectFit: 'cover',
              borderRadius: 14,
              border: '1px solid var(--tm-line)',
            }}
          />
          <div
            style={{
              padding: 18,
              borderRadius: 14,
              background: 'var(--tm-navy)',
              color: '#ffffff',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>
              Track {category} CF Expiry Automatically
            </div>
            <p style={{ margin: '0 0 14px', fontSize: 14, color: '#cfe0f5' }}>
              Manage your {category} register, inspection reports, and 90/60/30-day renewal alerts
              inside OSHone Portal.
            </p>
            <Link href="/portal" className="tm-btn tm-btn-gold" style={{ width: '100%' }}>
              <span>Open OSHone Register</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
