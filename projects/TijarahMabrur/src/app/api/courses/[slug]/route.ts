import { NextResponse, type NextRequest } from 'next/server';
import type { Prisma } from '@prisma/client';
import { writeAuditLog } from '@/lib/audit';
import { prisma } from '@/lib/db';
import { AuthError, getCurrentSession, isStaffRole, requireStaff } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import { patchCourseSchema } from '@/lib/training-validation';
import { serializeCourse } from '../_lib/serialize';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const session = await getCurrentSession();
    const staff = session ? isStaffRole(session.user.staffRole) : false;
    const isCatalogAdmin =
      session?.user.staffRole === 'SUPER_ADMIN' || session?.user.staffRole === 'TMSB_ADMIN';
    const now = new Date();

    const course = await prisma.course.findUnique({
      where: { slug },
      include: {
        sessions: {
          where: staff ? undefined : { endDate: { gte: now } },
          orderBy: { startDate: 'asc' },
          include: isCatalogAdmin
            ? { registrations: { orderBy: { createdAt: 'desc' } } }
            : {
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

    if (!course || (!course.isPublished && !staff)) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    return NextResponse.json({
      course: serializeCourse(course, { includeRegistrations: isCatalogAdmin }),
    });
  } catch (err) {
    console.error('[courses/[slug] GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load course details' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);
    const { slug } = await context.params;
    const ip = getClientIp(req);

    const existing = await prisma.course.findUnique({
      where: { slug },
      include: { sessions: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }

    const parsed = patchCourseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid update payload' },
        { status: 400 }
      );
    }

    const input = parsed.data;

    if (input.slug && input.slug !== existing.slug) {
      const conflict = await prisma.course.findUnique({
        where: { slug: input.slug },
        select: { id: true },
      });
      if (conflict) {
        return NextResponse.json(
          { error: `A course with slug "${input.slug}" already exists` },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const courseData: Prisma.CourseUpdateInput = {};
      if (input.slug !== undefined) courseData.slug = input.slug;
      if (input.title !== undefined) courseData.title = input.title;
      if (input.category !== undefined) courseData.category = input.category;
      if (input.summary !== undefined) courseData.summary = input.summary;
      if (input.outlineJson !== undefined) {
        courseData.outlineJson = input.outlineJson as Prisma.InputJsonValue;
      }
      if (input.duration !== undefined) courseData.duration = input.duration;
      if (input.feeMyr !== undefined) courseData.feeMyr = input.feeMyr;
      if (input.hrdCorpClaimable !== undefined) courseData.hrdCorpClaimable = input.hrdCorpClaimable;
      if (input.isPublished !== undefined) courseData.isPublished = input.isPublished;

      if (Object.keys(courseData).length > 0) {
        await tx.course.update({
          where: { id: existing.id },
          data: courseData,
        });
      }

      if (input.addSession) {
        await tx.courseSession.create({
          data: {
            courseId: existing.id,
            startDate: input.addSession.startDate,
            endDate: input.addSession.endDate,
            venue: input.addSession.venue,
            capacity: input.addSession.capacity,
          },
        });
      }

      if (input.updateSession) {
        const targetSession = await tx.courseSession.findFirst({
          where: { id: input.updateSession.id, courseId: existing.id },
        });
        if (!targetSession) {
          throw new AuthError('Target session not found for this course', 404);
        }
        const nextStart = input.updateSession.startDate ?? targetSession.startDate;
        const nextEnd = input.updateSession.endDate ?? targetSession.endDate;
        if (nextEnd.getTime() < nextStart.getTime()) {
          throw new AuthError('End date must be on or after the start date', 400);
        }
        await tx.courseSession.update({
          where: { id: targetSession.id },
          data: {
            startDate: nextStart,
            endDate: nextEnd,
            venue: input.updateSession.venue ?? targetSession.venue,
            capacity: input.updateSession.capacity ?? targetSession.capacity,
          },
        });
      }

      if (input.deleteSessionId) {
        const targetSession = await tx.courseSession.findFirst({
          where: { id: input.deleteSessionId, courseId: existing.id },
          select: { id: true },
        });
        if (!targetSession) {
          throw new AuthError('Target session not found for this course', 404);
        }
        await tx.courseSession.delete({
          where: { id: targetSession.id },
        });
      }

      if (input.updateRegistration) {
        const targetReg = await tx.courseRegistration.findFirst({
          where: {
            id: input.updateRegistration.id,
            session: { courseId: existing.id },
          },
          select: { id: true },
        });
        if (!targetReg) {
          throw new AuthError('Registration not found for this course', 404);
        }
        await tx.courseRegistration.update({
          where: { id: targetReg.id },
          data: { status: input.updateRegistration.status },
        });
      }

      return tx.course.findUniqueOrThrow({
        where: { id: existing.id },
        include: {
          sessions: {
            orderBy: { startDate: 'asc' },
            include: { registrations: { orderBy: { createdAt: 'desc' } } },
          },
        },
      });
    });

    await writeAuditLog({
      actorId: session.user.id,
      action: 'COURSE_UPDATED',
      entityType: 'Course',
      entityId: existing.id,
      ip,
      before: {
        slug: existing.slug,
        title: existing.title,
        isPublished: existing.isPublished,
        sessionCount: existing.sessions.length,
      },
      after: {
        slug: updated.slug,
        title: updated.title,
        isPublished: updated.isPublished,
        sessionCount: updated.sessions.length,
      },
    });

    return NextResponse.json({
      course: serializeCourse(updated, { includeRegistrations: true }),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[courses/[slug] PATCH] Failed:', err);
    return NextResponse.json({ error: 'Unable to update course' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);
    const { slug } = await context.params;
    const ip = getClientIp(req);

    const existing = await prisma.course.findUnique({
      where: { slug },
      select: { id: true, slug: true, title: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    await prisma.course.delete({
      where: { id: existing.id },
    });

    await writeAuditLog({
      actorId: session.user.id,
      action: 'COURSE_DELETED',
      entityType: 'Course',
      entityId: existing.id,
      ip,
      before: { slug: existing.slug, title: existing.title },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[courses/[slug] DELETE] Failed:', err);
    return NextResponse.json({ error: 'Unable to delete course' }, { status: 500 });
  }
}
