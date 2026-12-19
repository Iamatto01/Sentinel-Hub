'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/login');
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={busy}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        minHeight: 44,
        padding: '0 16px',
        borderRadius: 10,
        border: '1px solid var(--line)',
        background: '#ffffff',
        color: 'var(--text)',
        fontWeight: 700,
        fontSize: 15,
      }}
    >
      <LogOut size={18} />
      <span>{busy ? 'Signing out...' : 'Sign out'}</span>
    </button>
  );
}
