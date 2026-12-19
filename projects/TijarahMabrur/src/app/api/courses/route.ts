import { NextResponse, type NextRequest } from 'next/server';
import type { Prisma } from '@prisma/client';
import { writeAuditLog } from '@/lib/audit';
import { prisma } from '@/lib/db';
import { AuthError, getCurrentSession, isStaffRole, requireStaff } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import { createCourseSchema } from '@/lib/training-validation';
import { serializeCourse } from './_lib/serialize';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getCurrentSession();
    const staff = session ? isStaffRole(session.user.staffRole) : false;
    const isCatalogAdmin =
      session?.user.staffRole === 'SUPER_ADMIN' || session?.user.staffRole === 'TMSB_ADMIN';
    const now = new Date();

    const courses = await prisma.course.findMany({
      where: staff ? undefined : { isPublished: true },
      orderBy: [{ createdAt: 'desc' }],
      include: {
        sessions: {
          where: staff ? undefined : { endDate: { gte: now } },
          orderBy: { startDate: 'asc' },
          include: isCatalogAdmin
            ? {
                registrations: {
                  orderBy: { createdAt: 'desc' },
                },
              }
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

    return NextResponse.json({
      courses: courses.map((c) => serializeCourse(c, { includeRegistrations: isCatalogAdmin })),
    });
  } catch (err) {
    console.error('[courses GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load training courses' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);
    const ip = getClientIp(req);

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }

    const parsed = createCourseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid course payload' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const existing = await prisma.course.findUnique({
      where: { slug: input.slug },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { error: `A course with slug "${input.slug}" already exists` },
        { status: 409 }
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      const course = await tx.course.create({
        data: {
          slug: input.slug,
          title: input.title,
          category: input.category,
          summary: input.summary,
          outlineJson: input.outlineJson as Prisma.InputJsonValue,
          duration: input.duration,
          feeMyr: input.feeMyr ?? null,
          hrdCorpClaimable: input.hrdCorpClaimable,
          isPublished: input.isPublished,
        },
      });

      if (input.initialSession) {
        await tx.courseSession.create({
          data: {
            courseId: course.id,
            startDate: input.initialSession.startDate,
            endDate: input.initialSession.endDate,
            venue: input.initialSession.venue,
            capacity: input.initialSession.capacity,
          },
        });
      }

      return tx.course.findUniqueOrThrow({
        where: { id: course.id },
        include: {
          sessions: {
            orderBy: { startDate: 'asc' },
            include: { registrations: true },
          },
        },
      });
    });

    await writeAuditLog({
      actorId: session.user.id,
      action: 'COURSE_CREATED',
      entityType: 'Course',
      entityId: created.id,
      ip,
      after: {
        slug: created.slug,
        title: created.title,
        category: created.category,
        isPublished: created.isPublished,
        sessionCount: created.sessions.length,
      },
    });

    return NextResponse.json(
      { course: serializeCourse(created, { includeRegistrations: true }) },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[courses POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to create training course' }, { status: 500 });
  }
}
