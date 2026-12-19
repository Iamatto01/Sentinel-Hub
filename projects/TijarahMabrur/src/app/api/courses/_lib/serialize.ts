import type { Course, CourseRegistration, CourseSession } from '@prisma/client';
import {
  parseCourseOutline,
  type SerializedCourse,
  type SerializedCourseRegistration,
  type SerializedCourseSession,
} from '@/lib/training-validation';

export type CourseSessionWithRegs = CourseSession & {
  registrations?: CourseRegistration[];
  _count?: { registrations: number };
};

export type CourseWithSessions = Course & {
  sessions: CourseSessionWithRegs[];
};

export function serializeCourseSession(session: CourseSessionWithRegs): SerializedCourseSession {
  const registeredCount = session.registrations
    ? session.registrations.filter((r) => r.status !== 'CANCELLED').length
    : (session._count?.registrations ?? 0);

  return {
    id: session.id,
    courseId: session.courseId,
    startDate: session.startDate.toISOString(),
    endDate: session.endDate.toISOString(),
    venue: session.venue,
    capacity: session.capacity,
    registeredCount,
    remainingSeats: Math.max(0, session.capacity - registeredCount),
  };
}

export function serializeCourseRegistration(
  reg: CourseRegistration
): SerializedCourseRegistration {
  return {
    id: reg.id,
    sessionId: reg.sessionId,
    orgId: reg.orgId,
    participantName: reg.participantName,
    participantEmail: reg.participantEmail,
    participantPhone: reg.participantPhone,
    companyName: reg.companyName,
    status: reg.status,
    createdAt: reg.createdAt.toISOString(),
  };
}

export function serializeCourse(
  course: CourseWithSessions,
  options: { includeRegistrations?: boolean } = {}
): SerializedCourse {
  const sessions = course.sessions.map(serializeCourseSession);
  const base: SerializedCourse = {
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
    sessions,
  };

  if (options.includeRegistrations) {
    const regs: SerializedCourseRegistration[] = [];
    for (const s of course.sessions) {
      if (s.registrations) {
        for (const r of s.registrations) {
          regs.push(serializeCourseRegistration(r));
        }
      }
    }
    regs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    base.registrations = regs;
  }

  return base;
}
