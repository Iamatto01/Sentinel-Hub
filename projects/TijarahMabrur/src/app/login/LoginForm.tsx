'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  google_not_configured: 'Google sign-in is not configured on the server yet (missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET).',
  google_state_invalid: 'Google sign-in session expired. Please try again.',
  google_token_failed: 'Unable to complete Google sign-in. Please try again.',
  google_profile_failed: 'Unable to read your Google profile. Please try again.',
  google_email_unverified: 'Your Google account email is not verified.',
  account_disabled: 'This account is currently disabled. Contact an administrator.',
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const errCode = searchParams.get('error');
    if (errCode && OAUTH_ERROR_MESSAGES[errCode]) {
      setError(OAUTH_ERROR_MESSAGES[errCode]);
    }
  }, [searchParams]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        mode === 'register'
          ? { fullName, email, password }
          : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(
          data.error ||
            (mode === 'register'
              ? 'Registration failed. Please check your details.'
              : 'Sign in failed. Check your email and password.')
        );
        setLoading(false);
        return;
      }

      router.push('/portal');
      router.refresh();
    } catch {
      setError('Unable to reach the server. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 6,
          padding: 4,
          borderRadius: 12,
          background: '#f1f5f9',
        }}
      >
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError(null);
          }}
          style={{
            minHeight: 40,
            borderRadius: 9,
            border: 'none',
            fontWeight: 700,
            fontSize: 15,
            cursor: 'pointer',
            background: mode === 'login' ? '#ffffff' : 'transparent',
            color: mode === 'login' ? 'var(--navy, #0f172a)' : '#64748b',
            boxShadow: mode === 'login' ? '0 1px 3px rgba(15, 23, 42, 0.1)' : 'none',
          }}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError(null);
          }}
          style={{
            minHeight: 40,
            borderRadius: 9,
            border: 'none',
            fontWeight: 700,
            fontSize: 15,
            cursor: 'pointer',
            background: mode === 'register' ? '#ffffff' : 'transparent',
            color: mode === 'register' ? 'var(--navy, #0f172a)' : '#64748b',
            boxShadow: mode === 'register' ? '0 1px 3px rgba(15, 23, 42, 0.1)' : 'none',
          }}
        >
          Register
        </button>
      </div>

      <a
        href="/api/auth/google"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          minHeight: 48,
          borderRadius: 10,
          border: '1px solid var(--line, #cbd5e1)',
          background: '#ffffff',
          color: '#0f172a',
          fontWeight: 700,
          fontSize: 15,
          textDecoration: 'none',
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        <span>Continue with Google</span>
      </a>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#94a3b8', fontSize: 13 }}>
        <div style={{ flex: 1, height: 1, background: 'var(--line, #e2e8f0)' }} />
        <span>or with email</span>
        <div style={{ flex: 1, height: 1, background: 'var(--line, #e2e8f0)' }} />
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
        {mode === 'register' ? (
          <div>
            <label
              htmlFor="fullName"
              style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: 16 }}
            >
              Full name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ahmad bin Ali"
              style={{
                width: '100%',
                minHeight: 48,
                padding: '10px 14px',
                borderRadius: 10,
                border: '1px solid var(--line)',
                fontSize: 16,
                background: '#ffffff',
              }}
            />
          </div>
        ) : null}

        <div>
          <label
            htmlFor="email"
            style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: 16 }}
          >
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            style={{
              width: '100%',
              minHeight: 48,
              padding: '10px 14px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              fontSize: 16,
              background: '#ffffff',
            }}
          />
        </div>

        <div>
          <label
            htmlFor="password"
            style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: 16 }}
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            required
            minLength={mode === 'register' ? 8 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
            style={{
              width: '100%',
              minHeight: 48,
              padding: '10px 14px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              fontSize: 16,
              background: '#ffffff',
            }}
          />
        </div>

        {error ? (
          <div
            role="alert"
            style={{
              padding: '12px 14px',
              borderRadius: 10,
              background: 'var(--red-soft)',
              color: 'var(--red)',
              fontSize: 15,
              fontWeight: 600,
            }}
          >
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          style={{
            minHeight: 50,
            borderRadius: 10,
            border: 'none',
            background: loading ? '#64748b' : 'var(--blue)',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: 17,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading
            ? mode === 'register'
              ? 'Creating account...'
              : 'Signing in...'
            : mode === 'register'
              ? 'Create Account'
              : 'Sign In to Portal'}
        </button>
      </form>
    </div>
  );
}
