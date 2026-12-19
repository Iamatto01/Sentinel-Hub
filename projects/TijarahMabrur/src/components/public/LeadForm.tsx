'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';

interface LeadFormProps {
  source: string;
  variant?: 'contract' | 'contact';
  defaultMessage?: string;
  submitLabel?: string;
}

export function LeadForm({
  source,
  variant = 'contact',
  defaultMessage = '',
  submitLabel,
}: LeadFormProps) {
  const [companyName, setCompanyName] = useState('');
  const [address, setAddress] = useState('');
  const [contactName, setContactName] = useState('');
  const [position, setPosition] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [followUpPref, setFollowUpPref] = useState('Contact me as soon as possible');
  const [message, setMessage] = useState(defaultMessage);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const combinedMessage =
      variant === 'contract'
        ? `[Next Step: ${followUpPref}]${message.trim() ? `\n${message.trim()}` : ''}`
        : message.trim();

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source,
          companyName,
          address,
          contactName,
          position,
          phone,
          email,
          message: combinedMessage || undefined,
        }),
      });

      const json = (await res.json()) as { ok?: boolean; id?: string; error?: string };
      if (!res.ok) {
        setError(json.error || 'Could not submit your inquiry. Please verify your entries.');
        return;
      }

      setSubmittedId(json.id ?? 'submitted');
      setCompanyName('');
      setAddress('');
      setContactName('');
      setPosition('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch {
      setError('Network error while submitting your inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId) {
    return (
      <div
        role="status"
        style={{
          padding: 28,
          borderRadius: 16,
          background: '#f0fdf4',
          border: '1px solid #86efac',
          color: '#14532d',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <CheckCircle2 size={24} color="#16a34a" />
          <strong style={{ fontSize: 18 }}>Thank you! Your inquiry has been received.</strong>
        </div>
        <p style={{ margin: '0 0 16px', fontSize: 16 }}>
          Our Tijarah Mabrur engineering &amp; compliance team will reach out to you shortly.
          Reference ID: <code>{submittedId}</code>
        </p>
        <button
          type="button"
          className="tm-btn tm-btn-outline-dark"
          onClick={() => setSubmittedId(null)}
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  const isContract = variant === 'contract';

  return (
    <form onSubmit={handleSubmit} className="tm-form-grid" noValidate>
      <div className="tm-field">
        <label htmlFor={`${source}-company`}>
          {isContract ? 'Our Company Name' : 'Company / Organisation'}
        </label>
        <input
          id={`${source}-company`}
          type="text"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder="e.g. Syarikat Industri Maju Sdn. Bhd."
          className="tm-input"
        />
      </div>

      <div className="tm-field">
        <label htmlFor={`${source}-name`}>{isContract ? 'My Name *' : 'Full Name *'}</label>
        <input
          id={`${source}-name`}
          type="text"
          required
          value={contactName}
          onChange={(e) => setContactName(e.target.value)}
          placeholder="Your full name"
          className="tm-input"
        />
      </div>

      <div className="tm-field">
        <label htmlFor={`${source}-position`}>{isContract ? 'My Position' : 'Designation'}</label>
        <input
          id={`${source}-position`}
          type="text"
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          placeholder="e.g. HSE Manager / Plant Engineer"
          className="tm-input"
        />
      </div>

      <div className="tm-field">
        <label htmlFor={`${source}-phone`}>{isContract ? 'My Phone' : 'Phone Number'}</label>
        <input
          id={`${source}-phone`}
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="e.g. +6013 888 1300"
          className="tm-input"
        />
      </div>

      <div className="tm-field">
        <label htmlFor={`${source}-email`}>{isContract ? 'My Email *' : 'Email Address *'}</label>
        <input
          id={`${source}-email`}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="tm-input"
        />
      </div>

      <div className="tm-field">
        <label htmlFor={`${source}-address`}>{isContract ? 'Our Address' : 'Site / Plant Address'}</label>
        <input
          id={`${source}-address`}
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Plant location or business address"
          className="tm-input"
        />
      </div>

      {isContract && (
        <div className="tm-field tm-field-full">
          <label htmlFor={`${source}-next-step`}>What should we do next? *</label>
          <select
            id={`${source}-next-step`}
            value={followUpPref}
            onChange={(e) => setFollowUpPref(e.target.value)}
            className="tm-select"
          >
            <option value="Contact me as soon as possible">Contact me as soon as possible</option>
            <option value="Schedule a site inspection & quotation">
              Schedule a site inspection &amp; quotation
            </option>
            <option value="Send maintenance contract proposal">
              Send maintenance contract proposal
            </option>
          </select>
        </div>
      )}

      <div className="tm-field tm-field-full">
        <label htmlFor={`${source}-message`}>
          {isContract ? 'Any other message inquiry?' : 'How can we help you?'}
        </label>
        <textarea
          id={`${source}-message`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            isContract
              ? 'List your PMT, PMA, or PMD machinery count, calibration needs, or preferred schedule...'
              : 'Tell us about your DOSH inspection, calibration, OSH assessment, fabrication, or training requirements...'
          }
          className="tm-textarea"
        />
      </div>

      {error && (
        <div
          className="tm-field-full"
          role="alert"
          style={{
            padding: '12px 14px',
            borderRadius: 10,
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            fontSize: 15,
            fontWeight: 600,
          }}
        >
          {error}
        </div>
      )}

      <div className="tm-field-full">
        <button
          type="submit"
          disabled={submitting}
          className="tm-btn tm-btn-gold"
          style={{ minWidth: 220 }}
        >
          <Send size={16} />
          <span>
            {submitting
              ? 'Submitting...'
              : submitLabel || (isContract ? 'We Are Interested' : 'Send Inquiry')}
          </span>
        </button>
      </div>
    </form>
  );
}
