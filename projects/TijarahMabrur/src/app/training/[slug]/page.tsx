import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Users,
} from 'lucide-react';
import { prisma } from '@/lib/db';
import { parseCourseOutline, type SerializedCourseSession } from '@/lib/training-validation';
import { CourseRegistrationForm } from './CourseRegistrationForm';

export const dynamic = 'force-dynamic';

function formatDateRange(start: Date, end: Date): string {
  const opts: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  };
  const s = start.toLocaleDateString('en-MY', opts);
  const e = end.toLocaleDateString('en-MY', opts);
  return s === e ? s : `${s} – ${e}`;
}

export default async function CourseOutlinePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const now = new Date();

  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      sessions: {
        where: { endDate: { gte: now } },
        orderBy: { startDate: 'asc' },
        include: {
          _count: {
            select: {
              registrations: {
                where: { status: { not: 'CANCELLED' } },
              },
            },
          },
        },
      },
    },
  });

  if (!course || !course.isPublished) {
    notFound();
  }

  const outline = parseCourseOutline(course.outlineJson);

  const serializedSessions: SerializedCourseSession[] = course.sessions.map((s) => {
    const registeredCount = s._count.registrations;
    return {
      id: s.id,
      courseId: s.courseId,
      startDate: s.startDate.toISOString(),
      endDate: s.endDate.toISOString(),
      venue: s.venue,
      capacity: s.capacity,
      registeredCount,
      remainingSeats: Math.max(0, s.capacity - registeredCount),
    };
  });

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
      <header
        style={{
          background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-2) 100%)',
          color: '#ffffff',
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            padding: '18px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link
              href="/training"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                minHeight: 44,
                padding: '0 14px',
                borderRadius: 10,
                background: 'rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: 16,
              }}
            >
              <ArrowLeft size={18} />
              <span>All Training Courses</span>
            </Link>
            <Link
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: 44,
                padding: '0 14px',
                borderRadius: 10,
                color: '#d8e5f5',
                fontWeight: 600,
                fontSize: 16,
              }}
            >
              Home
            </Link>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Award size={22} color="#ffb31b" />
            <strong style={{ fontSize: 18 }}>Tijarah Mabrur</strong>
          </div>
        </div>

        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '18px 24px 40px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <span
              style={{
                padding: '5px 12px',
                borderRadius: 999,
                background: 'rgba(255, 255, 255, 0.16)',
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              {course.category}
            </span>
            {course.hrdCorpClaimable && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: '#16a34a',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                <CheckCircle2 size={15} />
                <span>HRD Corp Claimable</span>
              </span>
            )}
          </div>

          <h1 style={{ margin: '0 0 12px', fontSize: 36, lineHeight: 1.15 }}>{course.title}</h1>
          <p style={{ margin: '0 0 20px', maxWidth: 820, fontSize: 18, color: '#d8e5f5', lineHeight: 1.6 }}>
            {course.summary}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, fontSize: 16, fontWeight: 600 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={18} color="#ffb31b" />
              <span>Duration: {course.duration}</span>
            </div>
            <div>
              Fee:{' '}
              {course.feeMyr !== null
                ? `RM ${course.feeMyr.toLocaleString('en-MY')} / participant`
                : 'Request Quotation'}
            </div>
          </div>
        </div>
      </header>

      <main
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '32px 24px 64px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 28,
          alignItems: 'start',
        }}
      >
        <div style={{ display: 'grid', gap: 22 }}>
          {outline.learningOutcomes.length > 0 && (
            <section
              style={{
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: 16,
                padding: 24,
              }}
            >
              <h2 style={{ margin: '0 0 14px', fontSize: 22 }}>Learning Outcomes</h2>
              <ul style={{ margin: 0, paddingLeft: 22, display: 'grid', gap: 10, fontSize: 16 }}>
                {outline.learningOutcomes.map((item, idx) => (
                  <li key={idx} style={{ lineHeight: 1.55 }}>
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(outline.targetAudience || outline.prerequisites) && (
            <section
              style={{
                background: '#ffffff',
                border: '1px solid var(--line)',
                borderRadius: 16,
                padding: 24,
                display: 'grid',
                gap: 14,
              }}
            >
              {outline.targetAudience && (
                <div>
                  <h2 style={{ margin: '0 0 6px', fontSize: 20 }}>Who Should Attend</h2>
                  <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
                    {outline.targetAudience}
                  </p>
                </div>
              )}
              {outline.prerequisites && (
                <div>
                  <h2 style={{ margin: '0 0 6px', fontSize: 20 }}>Prerequisites</h2>
                  <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
                    {outline.prerequisites}
                  </p>
                </div>
              )}
            </section>
          )}

          <section
            style={{
              background: '#ffffff',
              border: '1px solid var(--line)',
              borderRadius: 16,
              padding: 24,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <BookOpen size={22} color="var(--blue)" />
              <h2 style={{ margin: 0, fontSize: 22 }}>Course Modules &amp; Syllabus</h2>
            </div>

            {outline.modules.length === 0 ? (
              <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
                Detailed module syllabus is available upon request during registration.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: 14 }}>
                {outline.modules.map((mod, idx) => (
                  <div
                    key={idx}
                    style={{
                      border: '1px solid var(--line)',
                      borderRadius: 12,
                      padding: 16,
                      background: 'var(--bg)',
                    }}
                  >
                    <h3 style={{ margin: '0 0 8px', fontSize: 18 }}>
                      {/^module\s+\d+\s*:/i.test(mod.title.trim())
                        ? mod.title
                        : `Module ${idx + 1}: ${mod.title}`}
                    </h3>
                    {mod.topics.length > 0 && (
                      <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 6, fontSize: 16 }}>
                        {mod.topics.map((topic, tIdx) => (
                          <li key={tIdx}>{topic}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside style={{ display: 'grid', gap: 22 }}>
          <section
            style={{
              background: '#ffffff',
              border: '1px solid var(--line)',
              borderRadius: 16,
              padding: 24,
            }}
          >
            <h2 style={{ margin: '0 0 14px', fontSize: 22 }}>Upcoming Dates &amp; Venues</h2>
            {course.sessions.length === 0 ? (
              <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
                No upcoming public sessions scheduled at the moment.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: 12 }}>
                {course.sessions.map((s) => {
                  const remaining = Math.max(0, s.capacity - s._count.registrations);
                  return (
                    <div
                      key={s.id}
                      style={{
                        border: '1px solid var(--line)',
                        borderRadius: 12,
                        padding: 14,
                        display: 'grid',
                        gap: 6,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 16 }}>
                        <Calendar size={17} color="var(--blue)" />
                        <span>{formatDateRange(s.startDate, s.endDate)}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, color: 'var(--muted)' }}>
                        <MapPin size={16} />
                        <span>{s.venue}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15 }}>
                        <Users size={16} color={remaining > 0 ? 'var(--green)' : 'var(--red)'} />
                        <span
                          style={{
                            fontWeight: 700,
                            color: remaining > 0 ? '#166534' : '#991b1b',
                          }}
                        >
                          {remaining > 0
                            ? `${remaining} of ${s.capacity} seats remaining`
                            : 'Session Full'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section
            style={{
              background: '#ffffff',
              border: '1px solid var(--line)',
              borderRadius: 16,
              padding: 24,
            }}
          >
            <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>Register for This Course</h2>
            <p style={{ margin: '0 0 18px', fontSize: 16, color: 'var(--muted)' }}>
              Reserve a seat for yourself or your team. Our training coordinator will follow up with
              joining instructions and HRD Corp grant details.
            </p>
            <CourseRegistrationForm
              courseSlug={course.slug}
              courseTitle={course.title}
              sessions={serializedSessions}
            />
          </section>
        </aside>
      </main>
    </div>
  );
}
