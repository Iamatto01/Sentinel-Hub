import type { Metadata } from 'next';
import { Camera } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { ScrollReveal } from '@/components/public/ScrollReveal';
import { GalleryClient } from '@/components/public/GalleryClient';

export const metadata: Metadata = {
  title: 'Our Gallery | Tijarah Mabrur',
  description:
    'Experiencing the journey of Tijarah Mabrur (M) Sdn. Bhd. — DOSH inspections, on-site calibrations, tank fabrication, EPCC, and field operations.',
};

export default function GalleryPage() {
  return (
    <PublicShell>
      <section className="tm-page-banner">
        <div className="tm-container">
          <ScrollReveal>
            <div className="tm-eyebrow">
              <Camera size={15} />
              <span>Project &amp; Field Showcase</span>
            </div>
            <h1>Our Gallery</h1>
            <p>
              Experiencing our journey and field deliveries across DOSH statutory inspections,
              on-site calibrations, steel fabrication, and safety technology deployments.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <section className="tm-section">
        <div className="tm-container">
          <ScrollReveal>
            <GalleryClient />
          </ScrollReveal>
        </div>
      </section>
    </PublicShell>
  );
}
