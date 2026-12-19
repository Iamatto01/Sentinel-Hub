'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { SerializedCourseSession } from '@/lib/training-validation';

interface CourseRegistrationFormProps {
  courseSlug: string;
  courseTitle: string;
  sessions: SerializedCourseSession[];
  defaultName?: string;
  defaultEmail?: string;
  defaultCompany?: string;
}

function formatDateRange(startIso: string, endIso: string): string {
  const opts: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  };
  const s = new Date(startIso).toLocaleDateString('en-MY', opts);
  const e = new Date(endIso).toLocaleDateString('en-MY', opts);
  return s === e ? s : `${s} – ${e}`;
}

export function CourseRegistrationForm({
  courseSlug,
  courseTitle,
  sessions,
  defaultName = '',
  defaultEmail = '',
  defaultCompany = '',
}: CourseRegistrationFormProps) {
  const firstAvailable = sessions.find((s) => s.remainingSeats > 0) ?? sessions[0];
  const [sessionId, setSessionId] = useState(firstAvailable?.id ?? '');
  const [participantName, setParticipantName] = useState(defaultName);
  const [participantEmail, setParticipantEmail] = useState(defaultEmail);
  const [participantPhone, setParticipantPhone] = useState('');
  const [companyName, setCompanyName] = useState(defaultCompany);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    id: string;
    participantName: string;
    remainingSeats: number;
  } | null>(null);

  const availableSessions = sessions.filter((s) => s.remainingSeats > 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch(`/api/courses/${encodeURIComponent(courseSlug)}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          participantName,
          participantEmail,
          participantPhone,
          companyName,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        registration?: { id: string; participantName: string };
        remainingSeats?: number;
      };

      if (!res.ok || !data.registration) {
        setErrorMsg(data.error || 'Unable to submit registration. Please check your details.');
        return;
      }

      setConfirmation({
        id: data.registration.id,
        participantName: data.registration.participantName,
        remainingSeats: data.remainingSeats ?? 0,
      });
    } catch {
      setErrorMsg('Network error while submitting registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div
        role="status"
        style={{
          background: '#f0fdf4',
          border: '1px solid #bbf7d0',
          borderRadius: 14,
          padding: 20,
          display: 'grid',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#166534' }}>
          <CheckCircle2 size={22} />
          <strong style={{ fontSize: 18 }}>Registration Received</strong>
        </div>
        <p style={{ margin: 0, fontSize: 16, color: '#14532d' }}>
          Thank you, <strong>{confirmation.participantName}</strong>. Your seat request for{' '}
          <strong>{courseTitle}</strong> has been recorded.
        </p>
        <div style={{ fontSize: 15, color: '#166534' }}>
          Reference ID: <code>{confirmation.id}</code>
        </div>
        <button
          type="button"
          onClick={() => {
            setConfirmation(null);
            setParticipantPhone('');
          }}
          style={{
            marginTop: 4,
            minHeight: 46,
            padding: '0 16px',
            borderRadius: 10,
            border: '1px solid #86efac',
            background: '#ffffff',
            color: '#166534',
            fontWeight: 700,
            fontSize: 16,
          }}
        >
          Register Another Participant
        </button>
      </div>
    );
  }

  if (sessions.length === 0 || availableSessions.length === 0) {
    return (
      <div
        style={{
          background: 'var(--bg)',
          border: '1px solid var(--line)',
          borderRadius: 12,
          padding: 18,
          fontSize: 16,
          color: 'var(--muted)',
        }}
      >
        {sessions.length === 0
          ? 'No upcoming public sessions are scheduled right now. Please contact Tijarah Mabrur for in-house corporate training arrangements.'
          : 'All upcoming sessions for this course are currently full. Please contact Tijarah Mabrur to join the waitlist.'}
      </div>
    );
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    minHeight: 46,
    padding: '10px 14px',
    borderRadius: 10,
    border: '1px solid var(--line)',
    background: '#ffffff',
    fontSize: 16,
    color: 'var(--text)',
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
      <div>
        <label
          htmlFor={`session-${courseSlug}`}
          style={{ display: 'block', fontSize: 16, fontWeight: 600, marginBottom: 6 }}
        >
          Select Training Session
        </label>
        <select
          id={`session-${courseSlug}`}
          value={sessionId}
          onChange={(e) => setSessionId(e.target.value)}
          required
          style={inputStyle}
        >
          {sessions.map((s) => (
            <option key={s.id} value={s.id} disabled={s.remainingSeats <= 0}>
              {formatDateRange(s.startDate, s.endDate)} — {s.venue} (
              {s.remainingSeats > 0 ? `${s.remainingSeats} seats left` : 'Full'})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor={`name-${courseSlug}`}
          style={{ display: 'block', fontSize: 16, fontWeight: 600, marginBottom: 6 }}
        >
          Participant Full Name
        </label>
        <input
          id={`name-${courseSlug}`}
          type="text"
          required
          minLength={2}
          maxLength={140}
          value={participantName}
          onChange={(e) => setParticipantName(e.target.value)}
          placeholder="e.g. Ahmad Zaki bin Rahman"
          style={inputStyle}
        />
      </div>

      <div>
        <label
          htmlFor={`email-${courseSlug}`}
          style={{ display: 'block', fontSize: 16, fontWeight: 600, marginBottom: 6 }}
        >
          Work Email Address
        </label>
        <input
          id={`email-${courseSlug}`}
          type="email"
          required
          maxLength={180}
          value={participantEmail}
          onChange={(e) => setParticipantEmail(e.target.value)}
          placeholder="name@company.com.my"
          style={inputStyle}
        />
      </div>

      <div>
        <label
          htmlFor={`phone-${courseSlug}`}
          style={{ display: 'block', fontSize: 16, fontWeight: 600, marginBottom: 6 }}
        >
          Contact Phone Number
        </label>
        <input
          id={`phone-${courseSlug}`}
          type="tel"
          required
          minLength={6}
          maxLength={40}
          value={participantPhone}
          onChange={(e) => setParticipantPhone(e.target.value)}
          placeholder="e.g. +6012-3456789"
          style={inputStyle}
        />
      </div>

      <div>
        <label
          htmlFor={`company-${courseSlug}`}
          style={{ display: 'block', fontSize: 16, fontWeight: 600, marginBottom: 6 }}
        >
          Company / Organisation Name
        </label>
        <input
          id={`company-${courseSlug}`}
          type="text"
          required
          minLength={2}
          maxLength={180}
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder="e.g. Acme Manufacturing Sdn Bhd"
          style={inputStyle}
        />
      </div>

      {errorMsg && (
        <div
          role="alert"
          style={{
            background: 'var(--red-soft)',
            color: '#991b1b',
            borderRadius: 10,
            padding: '10px 14px',
            fontSize: 16,
            fontWeight: 600,
          }}
        >
          {errorMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        style={{
          minHeight: 48,
          padding: '0 20px',
          borderRadius: 10,
          border: 'none',
          background: submitting ? '#64748b' : 'var(--blue)',
          color: '#ffffff',
          fontWeight: 700,
          fontSize: 16,
        }}
      >
        {submitting ? 'Submitting Registration...' : 'Submit Course Registration'}
      </button>
    </form>
  );
}
