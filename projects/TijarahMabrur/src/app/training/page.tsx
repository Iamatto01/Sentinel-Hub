import Link from 'next/link';
import { ArrowLeft, Award, Calendar, CheckCircle2, Clock, GraduationCap, MapPin } from 'lucide-react';
import { prisma } from '@/lib/db';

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

export default async function PublicTrainingCataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; hrd?: string }>;
}) {
  const { category, hrd } = await searchParams;
  const now = new Date();

  const courses = await prisma.course.findMany({
    where: {
      isPublished: true,
      ...(category ? { category } : {}),
      ...(hrd === '1' ? { hrdCorpClaimable: true } : {}),
    },
    orderBy: [{ createdAt: 'desc' }],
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

  const allCategories = await prisma.course.findMany({
    where: { isPublished: true },
    select: { category: true },
    distinct: ['category'],
    orderBy: { category: 'asc' },
  });

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
      <header
        style={{
          background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-2) 100%)',
          color: '#ffffff',
          borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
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
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Link
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                minHeight: 44,
                padding: '0 14px',
                borderRadius: 10,
                background: 'rgba(255, 255, 255, 0.1)',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: 16,
              }}
            >
              <ArrowLeft size={18} />
              <span>Back to Home</span>
            </Link>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Award size={24} color="#ffb31b" />
              <strong style={{ fontSize: 20 }}>Tijarah Mabrur Training</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link
              href="/portal/training"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: 44,
                padding: '0 16px',
                borderRadius: 10,
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: 16,
              }}
            >
              Client Portal
            </Link>
          </div>
        </div>

        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 24px 44px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 12px',
              borderRadius: 999,
              background: 'rgba(255, 179, 27, 0.18)',
              color: '#ffd166',
              fontWeight: 700,
              fontSize: 14,
              marginBottom: 14,
            }}
          >
            <GraduationCap size={18} />
            <span>DOSH-Aligned OSH &amp; Machinery Competency Programmes</span>
          </div>
          <h1 style={{ margin: '0 0 12px', fontSize: 38, lineHeight: 1.15 }}>
            Public Training Catalogue
          </h1>
          <p
            style={{
              margin: 0,
              maxWidth: 740,
              fontSize: 18,
              color: '#d8e5f5',
              lineHeight: 1.6,
            }}
          >
            Practical, industry-certified occupational safety, pressure vessel, boiler, lifting
            machinery, and HIRARC training delivered by experienced Malaysian safety practitioners.
          </p>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px 64px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 24,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <Link
              href="/training"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: 44,
                padding: '0 16px',
                borderRadius: 999,
                fontWeight: 600,
                fontSize: 15,
                background: !category && hrd !== '1' ? 'var(--navy)' : '#ffffff',
                color: !category && hrd !== '1' ? '#ffffff' : 'var(--text)',
                border: '1px solid var(--line)',
              }}
            >
              All Courses
            </Link>
            <Link
              href="/training?hrd=1"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                minHeight: 44,
                padding: '0 16px',
                borderRadius: 999,
                fontWeight: 600,
                fontSize: 15,
                background: hrd === '1' ? 'var(--green)' : '#ffffff',
                color: hrd === '1' ? '#ffffff' : '#166534',
                border: '1px solid #bbf7d0',
              }}
            >
              <CheckCircle2 size={16} />
              <span>HRD Corp Claimable</span>
            </Link>
            {allCategories.map((c) => {
              const active = category === c.category;
              return (
                <Link
                  key={c.category}
                  href={`/training?category=${encodeURIComponent(c.category)}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    minHeight: 44,
                    padding: '0 16px',
                    borderRadius: 999,
                    fontWeight: 600,
                    fontSize: 15,
                    background: active ? 'var(--blue)' : '#ffffff',
                    color: active ? '#ffffff' : 'var(--text)',
                    border: '1px solid var(--line)',
                  }}
                >
                  {c.category}
                </Link>
              );
            })}
          </div>
          <div style={{ fontSize: 15, color: 'var(--muted)', fontWeight: 600 }}>
            {courses.length} {courses.length === 1 ? 'programme' : 'programmes'} available
          </div>
        </div>

        {courses.length === 0 ? (
          <section
            style={{
              background: '#ffffff',
              border: '1px solid var(--line)',
              borderRadius: 16,
              padding: 40,
              textAlign: 'center',
            }}
          >
            <h2 style={{ margin: '0 0 8px', fontSize: 22 }}>No published courses match this filter</h2>
            <p style={{ margin: '0 0 20px', color: 'var(--muted)', fontSize: 16 }}>
              Check back soon for new public training schedules or contact Tijarah Mabrur for
              in-house corporate sessions.
            </p>
            <Link
              href="/training"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: 46,
                padding: '0 20px',
                borderRadius: 10,
                background: 'var(--blue)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 16,
              }}
            >
              Show All Programmes
            </Link>
          </section>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
              gap: 20,
            }}
          >
            {courses.map((course) => {
              const nextSession = course.sessions[0] ?? null;
              const nextSeats = nextSession
                ? Math.max(0, nextSession.capacity - nextSession._count.registrations)
                : 0;

              return (
                <article
                  key={course.id}
                  style={{
                    background: '#ffffff',
                    border: '1px solid var(--line)',
                    borderRadius: 16,
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 18,
                    boxShadow: '0 6px 20px rgba(7, 28, 55, 0.04)',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 8,
                        marginBottom: 12,
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '4px 10px',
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
                            gap: 5,
                            padding: '4px 10px',
                            borderRadius: 999,
                            background: 'var(--green-soft)',
                            color: '#166534',
                            fontWeight: 700,
                            fontSize: 13,
                          }}
                        >
                          <CheckCircle2 size={14} />
                          <span>HRD Corp Claimable</span>
                        </span>
                      )}
                    </div>

                    <h2 style={{ margin: '0 0 10px', fontSize: 22, lineHeight: 1.25 }}>
                      {course.title}
                    </h2>
                    <p
                      style={{
                        margin: '0 0 16px',
                        color: 'var(--muted)',
                        fontSize: 16,
                        lineHeight: 1.55,
                      }}
                    >
                      {course.summary}
                    </p>
                  </div>

                  <div style={{ display: 'grid', gap: 14 }}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 10,
                        padding: '12px 14px',
                        borderRadius: 12,
                        background: 'var(--bg)',
                        border: '1px solid var(--line)',
                        fontSize: 15,
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            fontSize: 13,
                            color: 'var(--muted)',
                            fontWeight: 600,
                          }}
                        >
                          <Clock size={14} />
                          <span>Duration</span>
                        </div>
                        <div style={{ fontWeight: 700, marginTop: 2 }}>{course.duration}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>
                          Course Fee
                        </div>
                        <div style={{ fontWeight: 700, marginTop: 2 }}>
                          {course.feeMyr !== null
                            ? `RM ${course.feeMyr.toLocaleString('en-MY')}`
                            : 'Request Quotation'}
                        </div>
                      </div>
                    </div>

                    <div style={{ fontSize: 14, color: 'var(--muted)' }}>
                      {nextSession ? (
                        <div style={{ display: 'grid', gap: 4 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text)', fontWeight: 600 }}>
                            <Calendar size={15} color="var(--blue)" />
                            <span>
                              Next: {formatDateRange(nextSession.startDate, nextSession.endDate)}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <MapPin size={15} />
                            <span>
                              {nextSession.venue} ·{' '}
                              {nextSeats > 0 ? `${nextSeats} seats left` : 'Session full'}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <span>Upcoming public dates TBA — register interest on course page.</span>
                      )}
                    </div>

                    <Link
                      href={`/training/${course.slug}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: 46,
                        padding: '0 18px',
                        borderRadius: 10,
                        background: 'var(--blue)',
                        color: '#ffffff',
                        fontWeight: 700,
                        fontSize: 16,
                      }}
                    >
                      View Outline &amp; Register
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
