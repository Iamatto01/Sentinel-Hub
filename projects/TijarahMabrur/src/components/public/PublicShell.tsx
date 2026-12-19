import type { ReactNode } from 'react';
import { poppins, quicksand } from './fonts';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';
import './public.css';
import './wix-clone.css';

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className={`tm-public ${poppins.variable} ${quicksand.variable}`}>
      <PublicHeader />
      <main style={{ flex: 1 }}>{children}</main>
      <PublicFooter />
    </div>
  );
}
