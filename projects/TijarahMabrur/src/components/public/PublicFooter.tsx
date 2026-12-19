'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Globe, Mail, MessageCircle, Phone } from 'lucide-react';
import { TMSB_CONTACT } from '@/components/public/wix-media';

export function PublicFooter() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(true);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  async function handleSubscribe(e: FormEvent) {
    e.preventDefault();
    if (!consent) {
      setStatus('error');
      setFeedback('Please tick the box to subscribe to our mailing list.');
      return;
    }

    setStatus('submitting');
    setFeedback('');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'mailing_list',
          contactName: 'Mailing List Subscriber',
          email,
          message: 'Subscribed via Tijarah Mabrur footer mailing list.',
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus('error');
        setFeedback(json.error || 'Subscription failed. Please check your email.');
        return;
      }
      setStatus('success');
      setFeedback('Subscribed! Thank you for joining Tijarah Mabrur updates.');
      setEmail('');
    } catch {
      setStatus('error');
      setFeedback('Network error. Please try again later.');
    }
  }

  return (
    <>
      <footer className="wx-footer">
        <div className="wx-wrap">
          <div className="wx-footer-top">
            {/* Left column: Contact Us + Headquarters + Working Hour */}
            <div>
              <h2 style={{ margin: '0 0 14px', fontSize: 22, fontWeight: 700, color: '#ffffff' }}>
                Contact Us
              </h2>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#cbd5e1', marginBottom: 4 }}>
                Headquarters
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#ffffff', marginBottom: 4 }}>
                {TMSB_CONTACT.companyFull} <span style={{ fontWeight: 400, color: '#94a3b8' }}>{TMSB_CONTACT.ssm}</span>
              </div>
              <p style={{ margin: '0 0 18px', fontSize: 13.5, lineHeight: 1.6, color: '#cbd5e1' }}>
                {TMSB_CONTACT.hqAddress.join(', ')}
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '10px 20px',
                  fontSize: 13.5,
                  marginBottom: 24,
                }}
              >
                <a href="tel:+60341444035" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Phone size={15} />
                  <span>+603 4144 4035</span>
                </a>
                <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer">
                  f &nbsp; Tijarah Mabrur Sdn Bhd
                </a>
                <a href="tel:+60138881300" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Phone size={15} />
                  <span>+6013 888 1300</span>
                </a>
                <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer">
                  ig &nbsp; Tijarah Mabrur Sdn Bhd
                </a>
                <a
                  href="mailto:tmsb@tijarahmabrur.com"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <Mail size={15} />
                  <span>tmsb@tijarahmabrur.com</span>
                </a>
                <a
                  href="https://tijarah.sentinelai.studio"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <Globe size={15} />
                  <span>www.tijarahmabrur.com</span>
                </a>
              </div>

              <div style={{ fontSize: 13.5, fontWeight: 700, color: '#ffffff', marginBottom: 8 }}>
                Working Hour
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: 14,
                  fontSize: 13,
                  color: '#cbd5e1',
                }}
              >
                <div>
                  <strong style={{ color: '#ffffff', display: 'block' }}>Monday - Friday</strong>
                  8:30 am - 5:30 pm
                </div>
                <div>
                  <strong style={{ color: '#ffffff', display: 'block' }}>Saturday - Sunday</strong>
                  Close
                </div>
                <div>
                  <strong style={{ color: '#ffffff', display: 'block' }}>Public Holiday</strong>
                  Close
                </div>
              </div>
            </div>

            {/* Right column: Google Map embed */}
            <div>
              <div
                style={{
                  borderRadius: 6,
                  overflow: 'hidden',
                  border: '1px solid rgba(255,255,255,0.18)',
                  height: 235,
                  background: '#111827',
                }}
              >
                <iframe
                  title="Tijarah Mabrur Headquarters Map"
                  src="https://maps.google.com/maps?q=Starparc+Point+Setapak+Kuala+Lumpur&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="235"
                  style={{ border: 0, display: 'block' }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>

          {/* Branches Row */}
          <div style={{ marginTop: 28 }}>
            <span className="wx-footer-pill">Branch</span>
            <div className="wx-footer-branches" style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}>
              <div style={{ fontSize: 12.5, lineHeight: 1.6, color: '#cbd5e1' }}>
                <strong style={{ color: '#ffffff', display: 'block', marginBottom: 4 }}>
                  North Branch
                </strong>
                9-1, Persiaran Bayan Indah 4/B,
                <br />
                Bandar Bayan Baru, 11900
                <br />
                Bayan Lepas, Pulau Pinang.
              </div>
              <div style={{ fontSize: 12.5, lineHeight: 1.6, color: '#cbd5e1' }}>
                <strong style={{ color: '#ffffff', display: 'block', marginBottom: 4 }}>
                  South Branch
                </strong>
                No. 36, Jalan Dahlia 3,
                <br />
                Taman Seri Perling, 81200
                <br />
                Johor Bahru, Johor.
              </div>
              <div style={{ fontSize: 12.5, lineHeight: 1.6, color: '#cbd5e1' }}>
                <strong style={{ color: '#ffffff', display: 'block', marginBottom: 4 }}>
                  Fabrication Yard
                </strong>
                Lot 2294,
                <br />
                Batu 22, Jalan Sungai Lalang,
                <br />
                43500 Semenyih, Selangor.
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                {['IG', 'FB', 'X', 'IN', 'YT', 'TT'].map((s) => (
                  <Link
                    key={s}
                    href="/contact"
                    aria-label={`Tijarah Mabrur ${s}`}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: '#ffffff',
                      color: '#000000',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    {s}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Link Row */}
          <div style={{ marginTop: 28 }}>
            <span className="wx-footer-pill">Quick link</span>
            <div className="wx-footer-links">
              <div>
                <h4>About us</h4>
                <Link href="/about">Our Company</Link>
                <Link href="/team">Meet Our Team</Link>
                <Link href="/gallery">Our Gallery</Link>
              </div>
              <div>
                <h4>Our Core</h4>
                <Link href="/#our-core">DOSH Statutory</Link>
                <Link href="/#our-core">Annual Service</Link>
                <Link href="/#our-core">On-site Calibration</Link>
                <Link href="/#contract-signup">Service Contract</Link>
              </div>
              <div>
                <h4>Our Expertise</h4>
                <Link href="/expertise">EPCC I AI</Link>
                <Link href="/expertise">Safety I AI</Link>
                <Link href="/expertise">Fabrication</Link>
                <Link href="/training">Training I Team Building</Link>
                <Link href="/maintenance">Maintenance</Link>
              </div>
              <div>
                <h4>Our Service</h4>
                <Link href="/#our-service">Cleaning Service</Link>
                <Link href="/#our-service">NDT I Integrity Test</Link>
                <Link href="/#our-service">3rd Party</Link>
                <Link href="/#our-service">Competent Manpower</Link>
              </div>
              <div>
                <h4>Product</h4>
                <Link href="/#products">Pressure Vessel</Link>
                <Link href="/#products">Pneumatic Accessories</Link>
                <Link href="/#products">Puma Compressor</Link>
                <Link href="/#products">Vapor</Link>
                <Link href="/#products">BioSolv</Link>
              </div>
            </div>
          </div>

          {/* Mailing List Box */}
          <div
            style={{
              marginTop: 32,
              background: '#ffffff',
              color: '#111827',
              borderRadius: 6,
              padding: '22px 24px',
              maxWidth: 740,
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>
              Join our mailing list
            </div>
            <form onSubmit={handleSubscribe}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 1fr) auto',
                  gap: 14,
                  alignItems: 'end',
                }}
              >
                <div>
                  <label
                    htmlFor="wx-mail-input"
                    style={{ display: 'block', fontSize: 13, color: '#475569', marginBottom: 4 }}
                  >
                    Email *
                  </label>
                  <input
                    id="wx-mail-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                      width: '100%',
                      border: 0,
                      borderBottom: '1.5px solid #111827',
                      padding: '8px 2px',
                      fontSize: 15,
                      outline: 'none',
                    }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  style={{
                    minHeight: 42,
                    padding: '0 32px',
                    borderRadius: 999,
                    border: 'none',
                    background: '#000000',
                    color: '#ffffff',
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  {status === 'submitting' ? 'Sending...' : 'Subscribe'}
                </button>
              </div>

              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  marginTop: 12,
                  fontSize: 13,
                  color: '#334155',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span>I want to subscribe to your mailing list.</span>
              </label>

              {feedback ? (
                <div
                  role="status"
                  style={{
                    marginTop: 10,
                    fontSize: 13.5,
                    fontWeight: 600,
                    color: status === 'success' ? '#166534' : '#991b1b',
                  }}
                >
                  {feedback}
                </div>
              ) : null}
            </form>
          </div>

          <div
            style={{
              marginTop: 24,
              paddingTop: 16,
              borderTop: '1px solid rgba(255,255,255,0.14)',
              textAlign: 'right',
              fontSize: 12,
              color: '#94a3b8',
            }}
          >
            All rights reserved © Tijarah Mabrur (M) Sdn. Bhd. 2026.
          </div>
        </div>
      </footer>

      {/* Floating bottom-right Contact Us chat bubble (matches 00:00 - 00:52) */}
      <Link href="/contact" className="wx-floating-chat" aria-label="Contact Us">
        <span className="wx-floating-chat-pill">Contact Us</span>
        <span className="wx-floating-chat-circle">
          <MessageCircle size={24} />
        </span>
      </Link>
    </>
  );
}
