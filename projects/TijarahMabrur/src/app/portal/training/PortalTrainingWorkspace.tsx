'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  MapPin,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import {
  COURSE_CATEGORIES,
  slugifyCourseTitle,
  type CourseOutline,
  type RegistrationStatusValue,
  type SerializedCourse,
} from '@/lib/training-validation';

interface PortalTrainingWorkspaceProps {
  initialCourses: SerializedCourse[];
  isCatalogAdmin: boolean;
  userName: string;
  userEmail: string;
  defaultCompany: string;
}

interface OutlineModuleDraft {
  title: string;
  topicsText: string;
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

export function PortalTrainingWorkspace({
  initialCourses,
  isCatalogAdmin,
  userName,
  userEmail,
  defaultCompany,
}: PortalTrainingWorkspaceProps) {
  const [courses, setCourses] = useState<SerializedCourse[]>(initialCourses);
  const [activeTab, setActiveTab] = useState<'courses' | 'registrations'>('courses');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  // Course Create/Edit Form State
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [category, setCategory] = useState<string>(COURSE_CATEGORIES[0]);
  const [duration, setDuration] = useState('2 Days');
  const [feeMyr, setFeeMyr] = useState('');
  const [hrdCorpClaimable, setHrdCorpClaimable] = useState(true);
  const [isPublished, setIsPublished] = useState(true);
  const [summary, setSummary] = useState('');
  const [outcomesText, setOutcomesText] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [prerequisites, setPrerequisites] = useState('');
  const [modules, setModules] = useState<OutlineModuleDraft[]>([
    { title: '', topicsText: '' },
  ]);
  const [includeInitialSession, setIncludeInitialSession] = useState(false);
  const [initStartDate, setInitStartDate] = useState('');
  const [initEndDate, setInitEndDate] = useState('');
  const [initVenue, setInitVenue] = useState('');
  const [initCapacity, setInitCapacity] = useState('25');

  // Per-course "Add Session" inline form state
  const [sessionFormCourseSlug, setSessionFormCourseSlug] = useState<string | null>(null);
  const [sessStartDate, setSessStartDate] = useState('');
  const [sessEndDate, setSessEndDate] = useState('');
  const [sessVenue, setSessVenue] = useState('');
  const [sessCapacity, setSessCapacity] = useState('25');

  // Registration Filter (staff)
  const [regCourseFilter, setRegCourseFilter] = useState('ALL');
  const [regStatusFilter, setRegStatusFilter] = useState('ALL');

  // Client Registration Modal State
  const [registerCourse, setRegisterCourse] = useState<SerializedCourse | null>(null);
  const [regSessionId, setRegSessionId] = useState('');
  const [regName, setRegName] = useState(userName);
  const [regEmail, setRegEmail] = useState(userEmail);
  const [regPhone, setRegPhone] = useState('');
  const [regCompany, setRegCompany] = useState(defaultCompany);
  const [regSuccess, setRegSuccess] = useState<string | null>(null);

  async function refreshCourses() {
    setErrorBanner(null);
    const res = await fetch('/api/courses', { cache: 'no-store' });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setErrorBanner(data.error || 'Failed to refresh courses');
      return;
    }
    const data = (await res.json()) as { courses: SerializedCourse[] };
    setCourses(data.courses);
  }

  function openCreateCourseModal() {
    setEditingSlug(null);
    setTitle('');
    setSlug('');
    setSlugTouched(false);
    setCategory(COURSE_CATEGORIES[0]);
    setDuration('2 Days');
    setFeeMyr('');
    setHrdCorpClaimable(true);
    setIsPublished(true);
    setSummary('');
    setOutcomesText('');
    setTargetAudience('');
    setPrerequisites('');
    setModules([{ title: '', topicsText: '' }]);
    setIncludeInitialSession(false);
    setInitStartDate('');
    setInitEndDate('');
    setInitVenue('');
    setInitCapacity('25');
    setErrorBanner(null);
    setCourseModalOpen(true);
  }

  function openEditCourseModal(course: SerializedCourse) {
    setEditingSlug(course.slug);
    setTitle(course.title);
    setSlug(course.slug);
    setSlugTouched(true);
    setCategory(course.category);
    setDuration(course.duration);
    setFeeMyr(course.feeMyr !== null ? String(course.feeMyr) : '');
    setHrdCorpClaimable(course.hrdCorpClaimable);
    setIsPublished(course.isPublished);
    setSummary(course.summary);
    setOutcomesText(course.outlineJson.learningOutcomes.join('\n'));
    setTargetAudience(course.outlineJson.targetAudience ?? '');
    setPrerequisites(course.outlineJson.prerequisites ?? '');
    setModules(
      course.outlineJson.modules.length > 0
        ? course.outlineJson.modules.map((m) => ({
            title: m.title,
            topicsText: m.topics.join('\n'),
          }))
        : [{ title: '', topicsText: '' }]
    );
    setIncludeInitialSession(false);
    setErrorBanner(null);
    setCourseModalOpen(true);
  }

  function buildOutlinePayload(): CourseOutline {
    return {
      learningOutcomes: outcomesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      targetAudience: targetAudience.trim() || undefined,
      prerequisites: prerequisites.trim() || undefined,
      modules: modules
        .filter((m) => m.title.trim().length > 0)
        .map((m) => ({
          title: m.title.trim(),
          topics: m.topicsText
            .split('\n')
            .map((t) => t.trim())
            .filter(Boolean),
        })),
    };
  }

  async function handleSaveCourse(e: React.FormEvent) {
    e.preventDefault();
    setErrorBanner(null);
    setBusyKey('save-course');

    try {
      const outlineJson = buildOutlinePayload();
      const parsedFee = feeMyr.trim() === '' ? null : Number.parseInt(feeMyr.trim(), 10);

      if (editingSlug) {
        const res = await fetch(`/api/courses/${encodeURIComponent(editingSlug)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slug,
            title,
            category,
            summary,
            duration,
            feeMyr: parsedFee,
            hrdCorpClaimable,
            isPublished,
            outlineJson,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          setErrorBanner(data.error || 'Unable to update course');
          return;
        }
      } else {
        const payload: Record<string, unknown> = {
          slug,
          title,
          category,
          summary,
          duration,
          feeMyr: parsedFee,
          hrdCorpClaimable,
          isPublished,
          outlineJson,
        };
        if (includeInitialSession) {
          payload.initialSession = {
            startDate: initStartDate,
            endDate: initEndDate,
            venue: initVenue,
            capacity: Number.parseInt(initCapacity, 10),
          };
        }

        const res = await fetch('/api/courses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          setErrorBanner(data.error || 'Unable to create course');
          return;
        }
      }

      setCourseModalOpen(false);
      await refreshCourses();
    } finally {
      setBusyKey(null);
    }
  }

  async function handleTogglePublish(course: SerializedCourse) {
    setBusyKey(`pub-${course.id}`);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/courses/${encodeURIComponent(course.slug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !course.isPublished }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorBanner(data.error || 'Unable to update publish state');
        return;
      }
      await refreshCourses();
    } finally {
      setBusyKey(null);
    }
  }

  async function handleDeleteCourse(course: SerializedCourse) {
    if (!window.confirm(`Delete "${course.title}" and all its sessions/registrations?`)) {
      return;
    }
    setBusyKey(`del-${course.id}`);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/courses/${encodeURIComponent(course.slug)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorBanner(data.error || 'Unable to delete course');
        return;
      }
      await refreshCourses();
    } finally {
      setBusyKey(null);
    }
  }

  async function handleAddSession(e: React.FormEvent, courseSlug: string) {
    e.preventDefault();
    setBusyKey(`add-sess-${courseSlug}`);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/courses/${encodeURIComponent(courseSlug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addSession: {
            startDate: sessStartDate,
            endDate: sessEndDate,
            venue: sessVenue,
            capacity: Number.parseInt(sessCapacity, 10),
          },
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorBanner(data.error || 'Unable to add session');
        return;
      }
      setSessionFormCourseSlug(null);
      setSessStartDate('');
      setSessEndDate('');
      setSessVenue('');
      setSessCapacity('25');
      await refreshCourses();
    } finally {
      setBusyKey(null);
    }
  }

  async function handleDeleteSession(courseSlug: string, sessionId: string) {
    if (!window.confirm('Remove this training session and any linked registrations?')) {
      return;
    }
    setBusyKey(`del-sess-${sessionId}`);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/courses/${encodeURIComponent(courseSlug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deleteSessionId: sessionId }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorBanner(data.error || 'Unable to delete session');
        return;
      }
      await refreshCourses();
    } finally {
      setBusyKey(null);
    }
  }

  async function handleUpdateRegStatus(
    courseSlug: string,
    regId: string,
    status: RegistrationStatusValue
  ) {
    setBusyKey(`reg-${regId}`);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/courses/${encodeURIComponent(courseSlug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updateRegistration: { id: regId, status } }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorBanner(data.error || 'Unable to update registration status');
        return;
      }
      await refreshCourses();
    } finally {
      setBusyKey(null);
    }
  }

  async function handleClientRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!registerCourse) return;
    setBusyKey('client-register');
    setErrorBanner(null);
    setRegSuccess(null);

    try {
      const res = await fetch(`/api/courses/${encodeURIComponent(registerCourse.slug)}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: regSessionId,
          participantName: regName,
          participantEmail: regEmail,
          participantPhone: regPhone,
          companyName: regCompany,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        registration?: { id: string };
      };
      if (!res.ok || !data.registration) {
        setErrorBanner(data.error || 'Unable to complete registration');
        return;
      }
      setRegSuccess(
        `Registration submitted for ${registerCourse.title} (Ref: ${data.registration.id}).`
      );
      setRegisterCourse(null);
      setRegPhone('');
      await refreshCourses();
    } finally {
      setBusyKey(null);
    }
  }

  const flatRegistrations = useMemo(() => {
    const rows: Array<{
      id: string;
      courseTitle: string;
      courseSlug: string;
      sessionLabel: string;
      participantName: string;
      participantEmail: string;
      participantPhone: string;
      companyName: string;
      status: string;
      createdAt: string;
    }> = [];

    for (const c of courses) {
      const sessionMap = new Map(c.sessions.map((s) => [s.id, s]));
      for (const r of c.registrations ?? []) {
        if (regCourseFilter !== 'ALL' && c.slug !== regCourseFilter) continue;
        if (regStatusFilter !== 'ALL' && r.status !== regStatusFilter) continue;
        const sess = sessionMap.get(r.sessionId);
        rows.push({
          id: r.id,
          courseTitle: c.title,
          courseSlug: c.slug,
          sessionLabel: sess
            ? `${formatDateRange(sess.startDate, sess.endDate)} (${sess.venue})`
            : r.sessionId,
          participantName: r.participantName,
          participantEmail: r.participantEmail,
          participantPhone: r.participantPhone,
          companyName: r.companyName,
          status: r.status,
          createdAt: r.createdAt,
        });
      }
    }
    rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return rows;
  }, [courses, regCourseFilter, regStatusFilter]);

  const inputStyle: React.CSSProperties = {
    width: '100%',
    minHeight: 44,
    padding: '8px 12px',
    borderRadius: 10,
    border: '1px solid var(--line)',
    background: '#ffffff',
    fontSize: 16,
    color: 'var(--text)',
  };

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <h1 style={{ margin: '0 0 6px', fontSize: 30, lineHeight: 1.2 }}>
            {isCatalogAdmin ? 'Training Catalogue & Registrations' : 'OSH Training Programmes'}
          </h1>
          <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
            {isCatalogAdmin
              ? 'Manage public training courses, schedules, seat capacities, and participant registrations.'
              : 'Browse upcoming Tijarah Mabrur public training sessions and register your team directly.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link
            href="/training"
            target="_blank"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              minHeight: 44,
              padding: '0 16px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              background: '#ffffff',
              fontWeight: 600,
              fontSize: 15,
            }}
          >
            <span>Public Catalogue</span>
            <ExternalLink size={16} />
          </Link>

          {isCatalogAdmin && (
            <button
              type="button"
              onClick={openCreateCourseModal}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                minHeight: 44,
                padding: '0 18px',
                borderRadius: 10,
                border: 'none',
                background: 'var(--blue)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              <Plus size={18} />
              <span>Add Course</span>
            </button>
          )}
        </div>
      </div>

      {errorBanner && (
        <div
          role="alert"
          style={{
            background: 'var(--red-soft)',
            color: '#991b1b',
            borderRadius: 12,
            padding: '12px 16px',
            fontWeight: 600,
            fontSize: 15,
          }}
        >
          {errorBanner}
        </div>
      )}

      {regSuccess && (
        <div
          role="status"
          style={{
            background: 'var(--green-soft)',
            color: '#166534',
            borderRadius: 12,
            padding: '12px 16px',
            fontWeight: 600,
            fontSize: 15,
          }}
        >
          {regSuccess}
        </div>
      )}

      {isCatalogAdmin && (
        <div style={{ display: 'flex', gap: 10, borderBottom: '1px solid var(--line)', paddingBottom: 12 }}>
          <button
            type="button"
            onClick={() => setActiveTab('courses')}
            style={{
              minHeight: 44,
              padding: '0 18px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              background: activeTab === 'courses' ? 'var(--navy)' : '#ffffff',
              color: activeTab === 'courses' ? '#ffffff' : 'var(--text)',
              fontWeight: 700,
              fontSize: 15,
            }}
          >
            Courses &amp; Sessions ({courses.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('registrations')}
            style={{
              minHeight: 44,
              padding: '0 18px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              background: activeTab === 'registrations' ? 'var(--navy)' : '#ffffff',
              color: activeTab === 'registrations' ? '#ffffff' : 'var(--text)',
              fontWeight: 700,
              fontSize: 15,
            }}
          >
            Registrations ({courses.reduce((acc, c) => acc + (c.registrations?.length ?? 0), 0)})
          </button>
        </div>
      )}

      {activeTab === 'courses' && (
        <div style={{ display: 'grid', gap: 18 }}>
          {courses.length === 0 ? (
            <div
              style={{
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: 16,
                padding: 32,
                textAlign: 'center',
                color: 'var(--muted)',
              }}
            >
              No training courses available yet.
            </div>
          ) : (
            courses.map((course) => (
              <section
                key={course.id}
                style={{
                  background: '#ffffff',
                  border: '1px solid var(--line)',
                  borderRadius: 16,
                  padding: 22,
                  display: 'grid',
                  gap: 16,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                      <span
                        style={{
                          padding: '3px 10px',
                          borderRadius: 999,
                          background: 'var(--blue-soft)',
                          color: 'var(--navy-2)',
                          fontWeight: 700,
                          fontSize: 13,
                        }}
                      >
                        {course.category}
                      </span>
                      {course.hrdCorpClaimable && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '3px 10px',
                            borderRadius: 999,
                            background: 'var(--green-soft)',
                            color: '#166534',
                            fontWeight: 700,
                            fontSize: 13,
                          }}
                        >
                          <CheckCircle2 size={14} />
                          HRD Corp Claimable
                        </span>
                      )}
                      {isCatalogAdmin && (
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: 999,
                            background: course.isPublished ? '#dbeafe' : '#f1f5f9',
                            color: course.isPublished ? '#1e40af' : '#475569',
                            fontWeight: 700,
                            fontSize: 13,
                          }}
                        >
                          {course.isPublished ? 'Published' : 'Draft'}
                        </span>
                      )}
                    </div>

                    <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>
                      <GraduationCap
                        size={20}
                        style={{ verticalAlign: 'text-bottom', marginRight: 8, color: 'var(--blue)' }}
                      />
                      {course.title}
                    </h2>
                    <p style={{ margin: 0, color: 'var(--muted)', fontSize: 15 }}>{course.summary}</p>
                    <div style={{ marginTop: 8, fontSize: 14, color: 'var(--muted)', fontWeight: 600 }}>
                      Duration: {course.duration} · Fee:{' '}
                      {course.feeMyr !== null ? `RM ${course.feeMyr.toLocaleString('en-MY')}` : 'Quote'} · Slug:{' '}
                      <code>/training/{course.slug}</code>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Link
                      href={`/training/${course.slug}`}
                      target="_blank"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        minHeight: 44,
                        padding: '0 14px',
                        borderRadius: 10,
                        border: '1px solid var(--line)',
                        background: '#ffffff',
                        fontWeight: 600,
                        fontSize: 14,
                      }}
                    >
                      <span>Outline</span>
                      <ExternalLink size={14} />
                    </Link>

                    {isCatalogAdmin ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditCourseModal(course)}
                          style={{
                            minHeight: 44,
                            padding: '0 14px',
                            borderRadius: 10,
                            border: '1px solid var(--line)',
                            background: '#ffffff',
                            fontWeight: 600,
                            fontSize: 14,
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busyKey === `pub-${course.id}`}
                          onClick={() => handleTogglePublish(course)}
                          style={{
                            minHeight: 44,
                            padding: '0 14px',
                            borderRadius: 10,
                            border: '1px solid var(--line)',
                            background: '#ffffff',
                            fontWeight: 600,
                            fontSize: 14,
                          }}
                        >
                          {course.isPublished ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          disabled={busyKey === `del-${course.id}`}
                          onClick={() => handleDeleteCourse(course)}
                          style={{
                            minHeight: 44,
                            padding: '0 12px',
                            borderRadius: 10,
                            border: '1px solid #fecaca',
                            background: '#fef2f2',
                            color: '#991b1b',
                            fontWeight: 600,
                            fontSize: 14,
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={course.sessions.every((s) => s.remainingSeats <= 0)}
                        onClick={() => {
                          const firstOpen = course.sessions.find((s) => s.remainingSeats > 0);
                          setRegSessionId(firstOpen?.id ?? '');
                          setRegisterCourse(course);
                          setRegSuccess(null);
                          setErrorBanner(null);
                        }}
                        style={{
                          minHeight: 44,
                          padding: '0 18px',
                          borderRadius: 10,
                          border: 'none',
                          background: course.sessions.some((s) => s.remainingSeats > 0)
                            ? 'var(--blue)'
                            : '#94a3b8',
                          color: '#ffffff',
                          fontWeight: 700,
                          fontSize: 15,
                        }}
                      >
                        {course.sessions.some((s) => s.remainingSeats > 0)
                          ? 'Register Now'
                          : 'No Open Seats'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Sessions list */}
                <div
                  style={{
                    borderTop: '1px solid var(--line)',
                    paddingTop: 14,
                    display: 'grid',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <strong style={{ fontSize: 15 }}>
                      Training Sessions ({course.sessions.length})
                    </strong>
                    {isCatalogAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setSessionFormCourseSlug(
                            sessionFormCourseSlug === course.slug ? null : course.slug
                          );
                          setSessStartDate('');
                          setSessEndDate('');
                          setSessVenue('');
                          setSessCapacity('25');
                        }}
                        style={{
                          minHeight: 44,
                          padding: '0 12px',
                          borderRadius: 8,
                          border: '1px solid var(--line)',
                          background: 'var(--bg)',
                          fontWeight: 600,
                          fontSize: 14,
                        }}
                      >
                        {sessionFormCourseSlug === course.slug ? 'Cancel' : '+ Add Session'}
                      </button>
                    )}
                  </div>

                  {isCatalogAdmin && sessionFormCourseSlug === course.slug && (
                    <form
                      onSubmit={(e) => handleAddSession(e, course.slug)}
                      style={{
                        background: 'var(--bg)',
                        border: '1px solid var(--line)',
                        borderRadius: 12,
                        padding: 14,
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                        gap: 10,
                        alignItems: 'end',
                      }}
                    >
                      <div>
                        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                          Start Date
                        </label>
                        <input
                          type="date"
                          required
                          value={sessStartDate}
                          onChange={(e) => setSessStartDate(e.target.value)}
                          style={inputStyle}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                          End Date
                        </label>
                        <input
                          type="date"
                          required
                          value={sessEndDate}
                          onChange={(e) => setSessEndDate(e.target.value)}
                          style={inputStyle}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                          Venue
                        </label>
                        <input
                          type="text"
                          required
                          value={sessVenue}
                          onChange={(e) => setSessVenue(e.target.value)}
                          placeholder="Shah Alam / Online"
                          style={inputStyle}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                          Capacity
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={500}
                          required
                          value={sessCapacity}
                          onChange={(e) => setSessCapacity(e.target.value)}
                          style={inputStyle}
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={busyKey === `add-sess-${course.slug}`}
                        style={{
                          minHeight: 44,
                          padding: '0 16px',
                          borderRadius: 10,
                          border: 'none',
                          background: 'var(--blue)',
                          color: '#ffffff',
                          fontWeight: 700,
                          fontSize: 15,
                        }}
                      >
                        Save Session
                      </button>
                    </form>
                  )}

                  {course.sessions.length === 0 ? (
                    <div style={{ fontSize: 14, color: 'var(--muted)' }}>
                      No sessions scheduled yet.
                    </div>
                  ) : (
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
                        gap: 10,
                      }}
                    >
                      {course.sessions.map((s) => (
                        <div
                          key={s.id}
                          style={{
                            border: '1px solid var(--line)',
                            borderRadius: 10,
                            padding: 12,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 10,
                          }}
                        >
                          <div style={{ display: 'grid', gap: 3, fontSize: 14 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
                              <Calendar size={14} color="var(--blue)" />
                              <span>{formatDateRange(s.startDate, s.endDate)}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--muted)' }}>
                              <MapPin size={14} />
                              <span>{s.venue}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <Users size={14} />
                              <span>
                                {s.registeredCount} / {s.capacity} booked ({s.remainingSeats} left)
                              </span>
                            </div>
                          </div>

                          {isCatalogAdmin && (
                            <button
                              type="button"
                              aria-label="Delete session"
                              disabled={busyKey === `del-sess-${s.id}`}
                              onClick={() => handleDeleteSession(course.slug, s.id)}
                              style={{
                                minHeight: 40,
                                minWidth: 40,
                                borderRadius: 8,
                                border: '1px solid #fecaca',
                                background: '#fef2f2',
                                color: '#991b1b',
                              }}
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            ))
          )}
        </div>
      )}

      {isCatalogAdmin && activeTab === 'registrations' && (
        <section
          style={{
            background: '#ffffff',
            border: '1px solid var(--line)',
            borderRadius: 16,
            padding: 22,
            display: 'grid',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <select
              aria-label="Filter by course"
              value={regCourseFilter}
              onChange={(e) => setRegCourseFilter(e.target.value)}
              style={{ ...inputStyle, width: 'auto', minWidth: 240 }}
            >
              <option value="ALL">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.title}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by registration status"
              value={regStatusFilter}
              onChange={(e) => setRegStatusFilter(e.target.value)}
              style={{ ...inputStyle, width: 'auto', minWidth: 180 }}
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">PENDING</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          {flatRegistrations.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--muted)' }}>No registrations match the current filters.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--line)' }}>
                    <th style={{ padding: '10px 8px' }}>Participant</th>
                    <th style={{ padding: '10px 8px' }}>Company</th>
                    <th style={{ padding: '10px 8px' }}>Course &amp; Session</th>
                    <th style={{ padding: '10px 8px' }}>Status</th>
                    <th style={{ padding: '10px 8px' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {flatRegistrations.map((r) => (
                    <tr key={r.id} style={{ borderBottom: '1px solid #edf1f5' }}>
                      <td style={{ padding: '10px 8px' }}>
                        <div style={{ fontWeight: 700 }}>{r.participantName}</div>
                        <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                          {r.participantEmail} · {r.participantPhone}
                        </div>
                      </td>
                      <td style={{ padding: '10px 8px' }}>{r.companyName}</td>
                      <td style={{ padding: '10px 8px' }}>
                        <div style={{ fontWeight: 600 }}>{r.courseTitle}</div>
                        <div style={{ fontSize: 13, color: 'var(--muted)' }}>{r.sessionLabel}</div>
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: 999,
                            fontWeight: 700,
                            fontSize: 13,
                            background:
                              r.status === 'CONFIRMED'
                                ? 'var(--green-soft)'
                                : r.status === 'CANCELLED'
                                ? 'var(--red-soft)'
                                : 'var(--yellow-soft)',
                            color:
                              r.status === 'CONFIRMED'
                                ? '#166534'
                                : r.status === 'CANCELLED'
                                ? '#991b1b'
                                : '#854d0e',
                          }}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {r.status !== 'CONFIRMED' && (
                            <button
                              type="button"
                              disabled={busyKey === `reg-${r.id}`}
                              onClick={() =>
                                handleUpdateRegStatus(r.courseSlug, r.id, 'CONFIRMED')
                              }
                              style={{
                                minHeight: 38,
                                padding: '0 10px',
                                borderRadius: 8,
                                border: '1px solid #bbf7d0',
                                background: '#f0fdf4',
                                color: '#166534',
                                fontWeight: 600,
                                fontSize: 13,
                              }}
                            >
                              Confirm
                            </button>
                          )}
                          {r.status !== 'CANCELLED' && (
                            <button
                              type="button"
                              disabled={busyKey === `reg-${r.id}`}
                              onClick={() =>
                                handleUpdateRegStatus(r.courseSlug, r.id, 'CANCELLED')
                              }
                              style={{
                                minHeight: 38,
                                padding: '0 10px',
                                borderRadius: 8,
                                border: '1px solid #fecaca',
                                background: '#fef2f2',
                                color: '#991b1b',
                                fontWeight: 600,
                                fontSize: 13,
                              }}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Course Create / Edit Modal */}
      {isCatalogAdmin && courseModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingSlug ? 'Edit Training Course' : 'Create Training Course'}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(7, 28, 55, 0.55)',
            display: 'grid',
            placeItems: 'center',
            padding: 20,
            zIndex: 50,
            overflowY: 'auto',
          }}
        >
          <form
            onSubmit={handleSaveCourse}
            style={{
              width: '100%',
              maxWidth: 780,
              background: '#ffffff',
              borderRadius: 16,
              padding: 24,
              display: 'grid',
              gap: 14,
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 22 }}>
                {editingSlug ? 'Edit Training Course' : 'Create Training Course'}
              </h2>
              <button
                type="button"
                onClick={() => setCourseModalOpen(false)}
                style={{
                  minHeight: 40,
                  padding: '0 14px',
                  borderRadius: 8,
                  border: '1px solid var(--line)',
                  background: '#ffffff',
                  fontWeight: 600,
                }}
              >
                Close
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Course Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    const next = e.target.value;
                    setTitle(next);
                    if (!slugTouched && !editingSlug) {
                      setSlug(slugifyCourseTitle(next));
                    }
                  }}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>URL Slug</label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value.toLowerCase());
                  }}
                  placeholder="steam-boiler-safety-level-1"
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Category</label>
                <input
                  type="text"
                  list="tm-course-categories"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={inputStyle}
                />
                <datalist id="tm-course-categories">
                  {COURSE_CATEGORIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Duration</label>
                <input
                  type="text"
                  required
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="2 Days (14 Hours)"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                  Fee (MYR, optional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={feeMyr}
                  onChange={(e) => setFeeMyr(e.target.value)}
                  placeholder="1200"
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={hrdCorpClaimable}
                  onChange={(e) => setHrdCorpClaimable(e.target.checked)}
                />
                HRD Corp Claimable
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                />
                Published on Public Site
              </label>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Summary</label>
              <textarea
                rows={3}
                required
                minLength={10}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                style={{ ...inputStyle, minHeight: 84 }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                Learning Outcomes (one per line)
              </label>
              <textarea
                rows={3}
                value={outcomesText}
                onChange={(e) => setOutcomesText(e.target.value)}
                placeholder="Understand DOSH statutory requirements under OSHA 1994..."
                style={{ ...inputStyle, minHeight: 80 }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                  Target Audience (optional)
                </label>
                <input
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                  Prerequisites (optional)
                </label>
                <input
                  type="text"
                  value={prerequisites}
                  onChange={(e) => setPrerequisites(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 16 }}>Course Modules</strong>
                <button
                  type="button"
                  onClick={() => setModules([...modules, { title: '', topicsText: '' }])}
                  style={{
                    minHeight: 38,
                    padding: '0 12px',
                    borderRadius: 8,
                    border: '1px solid var(--line)',
                    background: 'var(--bg)',
                    fontWeight: 600,
                  }}
                >
                  + Add Module
                </button>
              </div>
              {modules.map((mod, idx) => (
                <div
                  key={idx}
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: 10,
                    padding: 12,
                    display: 'grid',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="text"
                      placeholder={`Module ${idx + 1} title`}
                      value={mod.title}
                      onChange={(e) => {
                        const copy = [...modules];
                        copy[idx] = { ...copy[idx], title: e.target.value };
                        setModules(copy);
                      }}
                      style={inputStyle}
                    />
                    {modules.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setModules(modules.filter((_, i) => i !== idx))}
                        style={{
                          minHeight: 44,
                          padding: '0 12px',
                          borderRadius: 8,
                          border: '1px solid #fecaca',
                          background: '#fef2f2',
                          color: '#991b1b',
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Topics in this module (one per line)"
                    value={mod.topicsText}
                    onChange={(e) => {
                      const copy = [...modules];
                      copy[idx] = { ...copy[idx], topicsText: e.target.value };
                      setModules(copy);
                    }}
                    style={{ ...inputStyle, minHeight: 68 }}
                  />
                </div>
              ))}
            </div>

            {!editingSlug && (
              <div
                style={{
                  border: '1px solid var(--line)',
                  borderRadius: 12,
                  padding: 14,
                  background: 'var(--bg)',
                  display: 'grid',
                  gap: 10,
                }}
              >
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                  <input
                    type="checkbox"
                    checked={includeInitialSession}
                    onChange={(e) => setIncludeInitialSession(e.target.checked)}
                  />
                  Add an initial training session immediately
                </label>

                {includeInitialSession && (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                      gap: 10,
                    }}
                  >
                    <div>
                      <label style={{ display: 'block', fontSize: 13, fontWeight: 600 }}>Start Date</label>
                      <input
                        type="date"
                        required
                        value={initStartDate}
                        onChange={(e) => setInitStartDate(e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 13, fontWeight: 600 }}>End Date</label>
                      <input
                        type="date"
                        required
                        value={initEndDate}
                        onChange={(e) => setInitEndDate(e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 13, fontWeight: 600 }}>Venue</label>
                      <input
                        type="text"
                        required
                        value={initVenue}
                        onChange={(e) => setInitVenue(e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: 13, fontWeight: 600 }}>Capacity</label>
                      <input
                        type="number"
                        min={1}
                        max={500}
                        required
                        value={initCapacity}
                        onChange={(e) => setInitCapacity(e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
              <button
                type="button"
                onClick={() => setCourseModalOpen(false)}
                style={{
                  minHeight: 44,
                  padding: '0 18px',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  background: '#ffffff',
                  fontWeight: 600,
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyKey === 'save-course'}
                style={{
                  minHeight: 44,
                  padding: '0 22px',
                  borderRadius: 10,
                  border: 'none',
                  background: 'var(--blue)',
                  color: '#ffffff',
                  fontWeight: 700,
                }}
              >
                {busyKey === 'save-course' ? 'Saving...' : editingSlug ? 'Update Course' : 'Create Course'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Client Direct Registration Modal */}
      {!isCatalogAdmin && registerCourse && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Register for ${registerCourse.title}`}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(7, 28, 55, 0.55)',
            display: 'grid',
            placeItems: 'center',
            padding: 20,
            zIndex: 50,
          }}
        >
          <form
            onSubmit={handleClientRegister}
            style={{
              width: '100%',
              maxWidth: 520,
              background: '#ffffff',
              borderRadius: 16,
              padding: 24,
              display: 'grid',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>Register: {registerCourse.title}</h2>
              <button
                type="button"
                onClick={() => setRegisterCourse(null)}
                style={{
                  minHeight: 40,
                  padding: '0 12px',
                  borderRadius: 8,
                  border: '1px solid var(--line)',
                  background: '#ffffff',
                }}
              >
                Close
              </button>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Session</label>
              <select
                required
                value={regSessionId}
                onChange={(e) => setRegSessionId(e.target.value)}
                style={inputStyle}
              >
                {registerCourse.sessions.map((s) => (
                  <option key={s.id} value={s.id} disabled={s.remainingSeats <= 0}>
                    {formatDateRange(s.startDate, s.endDate)} — {s.venue} ({s.remainingSeats} left)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>
                Participant Name
              </label>
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Email</label>
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Phone</label>
              <input
                type="tel"
                required
                minLength={6}
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="+6012-3456789"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 4 }}>Company</label>
              <input
                type="text"
                required
                value={regCompany}
                onChange={(e) => setRegCompany(e.target.value)}
                style={inputStyle}
              />
            </div>

            <button
              type="submit"
              disabled={busyKey === 'client-register'}
              style={{
                minHeight: 46,
                borderRadius: 10,
                border: 'none',
                background: 'var(--blue)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 16,
              }}
            >
              {busyKey === 'client-register' ? 'Submitting...' : 'Submit Registration'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
