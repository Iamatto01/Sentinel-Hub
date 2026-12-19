import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentSession } from '@/lib/rbac';
import { LoginForm } from './LoginForm';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const session = await getCurrentSession();
  if (session) {
    redirect('/portal');
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(160deg, var(--navy) 0%, var(--navy-2) 100%)',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
      }}
    >
      <section
        style={{
          width: '100%',
          maxWidth: 440,
          background: '#ffffff',
          borderRadius: 18,
          padding: 32,
          boxShadow: '0 20px 45px rgba(7, 28, 55, 0.35)',
        }}
      >
        <div style={{ marginBottom: 24 }}>
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: 'var(--blue)',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            OSHone Portal
          </div>
          <h1 style={{ margin: '6px 0 8px', fontSize: 28, lineHeight: 1.2 }}>Sign in</h1>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 16 }}>
            Access your machinery register, service reports, calibration certificates, and HAFYX
            assessments.
          </p>
        </div>

        <LoginForm />

        <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--line)' }}>
          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: 44,
              fontSize: 15,
              fontWeight: 600,
              color: 'var(--muted)',
            }}
          >
            ← Back to Tijarah Mabrur website
          </Link>
        </div>
      </section>
    </main>
  );
}
