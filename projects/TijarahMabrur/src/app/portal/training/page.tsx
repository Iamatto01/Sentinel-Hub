import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { AuthError, requireAuth } from '@/lib/rbac';
import { parseCourseOutline, type SerializedCourse } from '@/lib/training-validation';
import { PortalTrainingWorkspace } from './PortalTrainingWorkspace';

export const dynamic = 'force-dynamic';

export default async function PortalTrainingPage() {
  let session;
  try {
    session = await requireAuth();
  } catch (err) {
    if (err instanceof AuthError && err.statusCode === 401) {
      redirect('/login');
    }
    throw err;
  }

  const isCatalogAdmin =
    session.user.staffRole === 'SUPER_ADMIN' || session.user.staffRole === 'TMSB_ADMIN';
  const now = new Date();

  let initialCourses: SerializedCourse[];

  if (isCatalogAdmin) {
    const coursesRaw = await prisma.course.findMany({
      orderBy: [{ createdAt: 'desc' }],
      include: {
        sessions: {
          orderBy: { startDate: 'asc' },
          include: {
            registrations: { orderBy: { createdAt: 'desc' } },
          },
        },
      },
    });

    initialCourses = coursesRaw.map((course) => {
      const registrations = course.sessions
        .flatMap((s) => s.registrations)
        .map((r) => ({
          id: r.id,
          sessionId: r.sessionId,
          orgId: r.orgId,
          participantName: r.participantName,
          participantEmail: r.participantEmail,
          participantPhone: r.participantPhone,
          companyName: r.companyName,
          status: r.status,
          createdAt: r.createdAt.toISOString(),
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

      return {
        id: course.id,
        slug: course.slug,
        title: course.title,
        category: course.category,
        summary: course.summary,
        outlineJson: parseCourseOutline(course.outlineJson),
        duration: course.duration,
        feeMyr: course.feeMyr,
        hrdCorpClaimable: course.hrdCorpClaimable,
        isPublished: course.isPublished,
        createdAt: course.createdAt.toISOString(),
        updatedAt: course.updatedAt.toISOString(),
        sessions: course.sessions.map((s) => {
          const regCount = s.registrations.filter((r) => r.status !== 'CANCELLED').length;
          return {
            id: s.id,
            courseId: s.courseId,
            startDate: s.startDate.toISOString(),
            endDate: s.endDate.toISOString(),
            venue: s.venue,
            capacity: s.capacity,
            registeredCount: regCount,
            remainingSeats: Math.max(0, s.capacity - regCount),
          };
        }),
        registrations,
      };
    });
  } else {
    const coursesRaw = await prisma.course.findMany({
      where: { isPublished: true },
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

    initialCourses = coursesRaw.map((course) => ({
      id: course.id,
      slug: course.slug,
      title: course.title,
      category: course.category,
      summary: course.summary,
      outlineJson: parseCourseOutline(course.outlineJson),
      duration: course.duration,
      feeMyr: course.feeMyr,
      hrdCorpClaimable: course.hrdCorpClaimable,
      isPublished: course.isPublished,
      createdAt: course.createdAt.toISOString(),
      updatedAt: course.updatedAt.toISOString(),
      sessions: course.sessions.map((s) => {
        const regCount = s._count.registrations;
        return {
          id: s.id,
          courseId: s.courseId,
          startDate: s.startDate.toISOString(),
          endDate: s.endDate.toISOString(),
          venue: s.venue,
          capacity: s.capacity,
          registeredCount: regCount,
          remainingSeats: Math.max(0, s.capacity - regCount),
        };
      }),
    }));
  }

  const activeOrgName =
    session.user.memberships.find((m) => m.orgId === session.activeOrgId)?.orgName ??
    session.user.memberships[0]?.orgName ??
    '';

  return (
    <PortalTrainingWorkspace
      initialCourses={initialCourses}
      isCatalogAdmin={isCatalogAdmin}
      userName={session.user.fullName}
      userEmail={session.user.email}
      defaultCompany={activeOrgName}
    />
  );
}
