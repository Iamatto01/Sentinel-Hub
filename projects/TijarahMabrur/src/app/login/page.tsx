import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { getSessionFromCookie } from '@/lib/auth';
import { LoginForm } from './LoginForm';

export const dynamic = 'force-dynamic';

const FEATURES = [
  'DOSH Statutory & Pressure Vessel Inspection',
  'Calibration Certificates & Safety Valve Testing',
  'HAFYX 360 Digital HIRARC & Safe Work Procedures',
  'Digital Field Service Reports & Approvals',
];

const BADGES = [
  { value: 'DOSH', label: 'JKKP REGISTERED' },
  { value: 'SIRIM QAS', label: '3RD PARTY AUDIT' },
  { value: 'OSHone', label: 'DIGITAL PORTAL' },
];

export default async function LoginPage() {
  const session = await getSessionFromCookie();
  if (session) {
    redirect('/portal');
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
        background: '#ffffff',
      }}
    >
      {/* Left Brand Panel */}
      <section
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '32px clamp(24px, 4vw, 52px)',
          background:
            'radial-gradient(circle at 18% 20%, rgba(56, 189, 248, 0.22), transparent 45%), radial-gradient(circle at 85% 80%, rgba(23, 105, 255, 0.28), transparent 50%), linear-gradient(155deg, #0b1b36 0%, #153462 55%, #1e4b8f 100%)',
          color: '#ffffff',
          overflow: 'hidden',
        }}
      >
        <div>
          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 16px',
              borderRadius: 999,
              background: '#ffffff',
              color: '#0f172a',
              fontSize: 13.5,
              fontWeight: 700,
              textDecoration: 'none',
              boxShadow: '0 6px 18px rgba(15, 23, 42, 0.18)',
            }}
          >
            ← Back to Tijarah Mabrur
          </Link>
        </div>

        <div style={{ margin: '36px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'rgba(255, 255, 255, 0.14)',
                border: '1px solid rgba(255, 255, 255, 0.22)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShieldCheck size={20} color="#7dd3fc" />
            </div>
            <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-0.01em' }}>
              TIJARAH MABRUR
            </span>
          </div>

          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#7dd3fc',
              marginBottom: 10,
            }}
          >
            OSHONE PORTAL · STATUTORY &amp; SAFETY COMPLIANCE
          </div>

          <h1
            style={{
              margin: '0 0 14px',
              fontSize: 'clamp(28px, 3.2vw, 38px)',
              lineHeight: 1.15,
              fontWeight: 800,
              letterSpacing: '-0.02em',
            }}
          >
            Your Reliable Partner in OSH &amp; Statutory Compliance.
          </h1>

          <p
            style={{
              margin: '0 0 24px',
              fontSize: 15,
              lineHeight: 1.65,
              color: '#cbd5e1',
              maxWidth: 480,
            }}
          >
            Access your machinery register, DOSH statutory inspection records, calibration
            certificates, and HAFYX 360 risk assessments in one place.
          </p>

          <div style={{ display: 'grid', gap: 10, maxWidth: 480 }}>
            {FEATURES.map((item) => (
              <div
                key={item}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 14px',
                  borderRadius: 12,
                  background: 'rgba(15, 23, 42, 0.42)',
                  border: '1px solid rgba(148, 163, 184, 0.22)',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#f1f5f9',
                }}
              >
                <CheckCircle2 size={16} color="#38bdf8" style={{ flexShrink: 0 }} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: 10,
            maxWidth: 480,
          }}
        >
          {BADGES.map((b) => (
            <div
              key={b.value}
              style={{
                padding: '12px 10px',
                borderRadius: 12,
                background: 'rgba(15, 23, 42, 0.48)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 800, color: '#7dd3fc' }}>{b.value}</div>
              <div
                style={{
                  marginTop: 2,
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  color: '#cbd5e1',
                }}
              >
                {b.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Right Auth Panel */}
      <section
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px clamp(20px, 4vw, 48px)',
          background: '#ffffff',
        }}
      >
        <div style={{ width: '100%', maxWidth: 420 }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div
              style={{
                width: 48,
                height: 48,
                margin: '0 auto 12px',
                borderRadius: 14,
                background: '#eff6ff',
                border: '1px solid #dbeafe',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShieldCheck size={24} color="#1769ff" />
            </div>
            <h2
              style={{
                margin: '0 0 6px',
                fontSize: 24,
                fontWeight: 800,
                color: '#0f172a',
              }}
            >
              Tijarah Mabrur
            </h2>
            <p style={{ margin: 0, fontSize: 14, color: '#64748b' }}>
              Sign in or register for your OSHone Portal account
            </p>
          </div>

          <div
            style={{
              background: '#ffffff',
              borderRadius: 18,
              border: '1px solid #e2e8f0',
              padding: '24px 22px',
              boxShadow: '0 16px 40px rgba(15, 23, 42, 0.06)',
            }}
          >
            <Suspense fallback={<div style={{ padding: 20, textAlign: 'center' }}>Loading...</div>}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </section>
    </main>
  );
}
