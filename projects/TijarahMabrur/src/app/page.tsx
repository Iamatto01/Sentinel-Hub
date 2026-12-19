import Link from 'next/link';
import type { Metadata } from 'next';
import { PublicShell } from '@/components/public/PublicShell';
import { ScrollReveal } from '@/components/public/ScrollReveal';
import {
  OurCoreExact,
  OurExpertiseExact,
  OurServiceExact,
} from '@/components/public/WixHomeInteractive';
import { WIX_EXACT } from '@/components/public/wix-exact-media';

export const metadata: Metadata = {
  title: 'Home | Tijarah Mabrur',
  description:
    'Tijarah Mabrur (M) Sdn. Bhd. — Your Reliable Partner®. DOSH Statutory & Compliance, Annual Service, On-Site Calibration, Service Contract, OSHone Portal & HAFYX 360.',
};

export default function HomePage() {
  const doubledFeatures = [...WIX_EXACT.featuresCarousel, ...WIX_EXACT.featuresCarousel];
  const doubledProducts = [...WIX_EXACT.products, ...WIX_EXACT.products];

  return (
    <PublicShell>
      {/* 1. HERO WITH LIVE LOOPING VIDEO + WHITE S-CURVE WAVE + C-RING + BIG AGENCY LOGOS */}
      <section className="wx-hero">
        <video
          autoPlay
          muted
          loop
          playsInline
          poster={WIX_EXACT.heroPoster}
          className="wx-hero-bg"
        >
          <source src={WIX_EXACT.heroVideo} type="video/mp4" />
        </video>
        <div className="wx-hero-wash" />

        <div className="wx-hero-inner">
          <ScrollReveal>
            <h1 className="wx-hero-title">
              Your
              <br />
              Reliable
              <br />
              Partner.<sup className="wx-hero-reg">®</sup>
            </h1>
          </ScrollReveal>

          <ScrollReveal delayMs={100}>
            <div className="wx-hero-motto">
              <span className="wx-motto-dot" aria-hidden="true" />
              <p style={{ margin: 0 }}>
                Our motto, reflects our dedication to being a trusted and dependable companion
                throughout your journey. We deliver consistent support and uphold the highest
                standards of integrity to ensure you can rely on us every step of the way. Together,
                we build lasting relationships that drive growth, value, and long-term success.
              </p>
            </div>
            <div style={{ marginTop: 26, paddingLeft: 28 }}>
              <Link href="/about" className="wx-about-btn">
                About us
              </Link>
            </div>
          </ScrollReveal>
        </div>

        {/* Registered with + 5 big agency logos positioned over bottom-right of hero video */}
        <div className="wx-hero-badges-wrap">
          <div className="wx-registered-box">
            <div className="wx-registered-label">Registered with</div>
            <div className="wx-badges-row">
              {WIX_EXACT.registeredBadges.map((b) => (
                <img key={b.label} src={b.url} alt={b.label} title={b.label} />
              ))}
            </div>
          </div>
        </div>

        {/* Smooth white S-curve wave matching Wix bottom hero cutout */}
        <svg
          className="wx-hero-wave"
          viewBox="0 0 1440 210"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,0 L480,0 C570,0 595,180 700,180 L1440,180 L1440,210 L0,210 Z"
            fill="#ffffff"
          />
        </svg>
      </section>

      {/* 2. EXACT BLUE-PEACH C-RING + ENTER OSHONE PILL */}
      <section className="wx-oshone-strip">
        <div className="wx-wrap">
          <div className="wx-oshone-anchor">
            <div className="wx-oshone-ring-box">
              <div className="wx-oshone-donut" aria-hidden="true">
                <div className="wx-oshone-donut-hole" />
              </div>
              <Link href="/portal" className="wx-oshone-pill">
                ENTER OSHONE
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR CORE (matches 00:02 - 00:18) */}
      <OurCoreExact />

      {/* 4. OUR FEATURES — PITCH BLACK STAGGERED CAROUSEL (matches 00:18 - 00:24) */}
      <section className="wx-features-section">
        <div className="wx-wrap">
          <h2 className="wx-section-title">Our Features</h2>
        </div>

        <div className="wx-features-track-wrap">
          <div className="wx-features-track">
            {doubledFeatures.map((src, idx) => (
              <div key={`${src}-${idx}`} className="wx-feature-slide">
                <img src={src} alt={`Tijarah Mabrur project highlight ${idx + 1}`} />
              </div>
            ))}
          </div>
        </div>

        <div className="wx-wrap">
          <p
            style={{
              maxWidth: 780,
              margin: '12px auto 0',
              fontSize: 14.5,
              lineHeight: 1.75,
              color: '#e5e7eb',
            }}
          >
            Tijarah Mabrur Sdn Bhd provides complete EPCC (Engineering, Procurement, Construction,
            and Commissioning) services, managing projects from design and engineering through
            procurement, construction, and final commissioning. We ensure safe, high-quality, and
            timely project delivery, offering clients a single, reliable partner from start to
            finish.
          </p>
        </div>
      </section>

      {/* 5. OUR EXPERTISE — 6 TABS WITH SLIDING SHADOW IMAGE (matches 00:24 - 00:36) */}
      <OurExpertiseExact />

      {/* 6. OUR SERVICE — 4 TABS WITH 2x2 SPLIT CARDS (matches 00:37 - 00:46) */}
      <OurServiceExact />

      {/* 7. PRODUCT — HORIZONTAL AUTO-SCROLLING CUTOUTS (matches 00:46 - 00:48) */}
      <section id="products" className="wx-product-section">
        <div className="wx-wrap">
          <h2 className="wx-section-title">Product</h2>
        </div>

        <div style={{ overflow: 'hidden', padding: '16px 0' }}>
          <div className="wx-product-track">
            {doubledProducts.map((p, idx) => (
              <div key={`${p.name}-${idx}`} className="wx-product-item">
                <img src={p.url} alt={p.name} />
                <h4>{p.name}</h4>
                <p>{p.subtitle}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. OUR CLIENTS — WHITE ROUNDED SHADOW CARDS (matches 00:48 - 00:49) */}
      <section className="wx-clients-section">
        <div className="wx-wrap">
          <h2 style={{ margin: '0 0 6px', fontSize: 32, fontWeight: 700, color: '#111827' }}>
            Our Clients
          </h2>
          <p style={{ margin: 0, fontSize: 15, color: '#475569' }}>
            We Serve Not Customer Need, Because We Care.
          </p>

          <div className="wx-clients-row">
            {WIX_EXACT.clients.map((c) => (
              <div
                key={c.name}
                className="wx-client-card"
                title={c.name}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '12px 14px',
                  textAlign: 'center',
                }}
              >
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 800,
                    letterSpacing: '-0.02em',
                    color: '#0f172a',
                    lineHeight: 1.2,
                  }}
                >
                  {c.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
