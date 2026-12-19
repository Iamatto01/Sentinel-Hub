import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { PublicShell } from '@/components/public/PublicShell';
import { ScrollReveal } from '@/components/public/ScrollReveal';
import { LeadForm } from '@/components/public/LeadForm';
import { TMSB_CONTACT } from '@/components/public/wix-media';

export const metadata: Metadata = {
  title: 'Contact Us | Tijarah Mabrur',
  description:
    'Contact Tijarah Mabrur (M) Sdn. Bhd. — Headquarters in Setapak Kuala Lumpur, North Branch Penang, South Branch Johor, and Semenyih Fabrication Yard.',
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const params = await searchParams;
  const service = typeof params.service === 'string' ? params.service.trim() : '';
  const defaultMessage = service
    ? `Service inquiry regarding: ${service}\nPlease contact us with next steps and quotation details.`
    : '';

  return (
    <PublicShell>
      <section className="tm-page-banner">
        <div className="tm-container">
          <ScrollReveal>
            <div className="tm-eyebrow">
              <Phone size={15} />
              <span>Get in Touch</span>
            </div>
            <h1>Contact Tijarah Mabrur</h1>
            <p>
              Reach our engineering, DOSH compliance, calibration, OSH assessment, and training
              teams across Kuala Lumpur, Penang, Johor, and Selangor.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <section className="tm-section">
        <div className="tm-container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 32,
              alignItems: 'start',
            }}
          >
            <ScrollReveal>
              <div className="tm-card" style={{ padding: 28 }}>
                <div className="tm-section-kicker" style={{ marginBottom: 4 }}>
                  Service &amp; Project Inquiry
                </div>
                <h2 style={{ margin: '0 0 8px', fontSize: 26, color: 'var(--tm-navy)' }}>
                  Send Us a Message
                </h2>
                <p style={{ margin: '0 0 20px', color: 'var(--tm-muted)', fontSize: 15 }}>
                  Tell us about your facility, machinery compliance needs, or project scope and
                  our team will respond promptly.
                </p>
                <LeadForm
                  source="contact_page"
                  variant="contact"
                  defaultMessage={defaultMessage}
                  submitLabel="Submit Inquiry"
                />
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={90}>
              <div style={{ display: 'grid', gap: 18 }}>
                <div className="tm-card">
                  <h3 style={{ margin: '0 0 10px', fontSize: 20, color: 'var(--tm-navy)' }}>
                    Headquarters
                  </h3>
                  <p style={{ margin: '0 0 6px', fontWeight: 700 }}>{TMSB_CONTACT.companyFull}</p>
                  <p style={{ margin: '0 0 8px', color: 'var(--tm-muted)', fontSize: 15 }}>
                    {TMSB_CONTACT.hqAddress.join(', ')}
                  </p>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--tm-blue)', marginBottom: 12 }}>
                    {TMSB_CONTACT.ssm}
                  </div>
                  <div style={{ display: 'grid', gap: 8, fontSize: 15 }}>
                    <a
                      href="tel:+60341444035"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                    >
                      <Phone size={16} color="#1769ff" />
                      <span>Office: {TMSB_CONTACT.phoneOffice}</span>
                    </a>
                    <a
                      href="tel:+60138881300"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                    >
                      <Phone size={16} color="#1769ff" />
                      <span>Mobile / WhatsApp: {TMSB_CONTACT.phoneMobile}</span>
                    </a>
                    <a
                      href={`mailto:${TMSB_CONTACT.email}`}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                    >
                      <Mail size={16} color="#1769ff" />
                      <span>{TMSB_CONTACT.email}</span>
                    </a>
                  </div>
                </div>

                <div className="tm-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <Clock size={18} color="#1769ff" />
                    <h3 style={{ margin: 0, fontSize: 18, color: 'var(--tm-navy)' }}>
                      Working Hours
                    </h3>
                  </div>
                  <div style={{ display: 'grid', gap: 6, fontSize: 15 }}>
                    {TMSB_CONTACT.hours.map((h) => (
                      <div
                        key={h.day}
                        style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}
                      >
                        <span style={{ color: 'var(--tm-muted)' }}>{h.day}</span>
                        <strong>{h.time}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="tm-card">
                  <h3 style={{ margin: '0 0 12px', fontSize: 18, color: 'var(--tm-navy)' }}>
                    Regional Branches &amp; Fabrication Yard
                  </h3>
                  <div style={{ display: 'grid', gap: 14 }}>
                    {TMSB_CONTACT.branches.map((branch) => (
                      <div key={branch.name} style={{ display: 'flex', gap: 10 }}>
                        <MapPin size={18} color="#ffb31b" style={{ flexShrink: 0, marginTop: 3 }} />
                        <div>
                          <strong style={{ display: 'block', fontSize: 15 }}>{branch.name}</strong>
                          <span style={{ fontSize: 14, color: 'var(--tm-muted)' }}>
                            {branch.lines.join(' ')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
