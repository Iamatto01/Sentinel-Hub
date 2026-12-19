import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { checkRateLimit } from '@/lib/auth-crypto';
import { prisma } from '@/lib/db';
import { AuthError, getCurrentSession } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import { courseRegistrationSchema } from '@/lib/training-validation';

export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const ip = getClientIp(req) ?? 'unknown';
  const rate = checkRateLimit(`course-register:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many registration requests. Please wait a minute and try again.' },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const { slug } = await context.params;
    const authSession = await getCurrentSession();

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }

    const parsed = courseRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid registration details' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const orgId = authSession
      ? authSession.activeOrgId ?? authSession.user.memberships[0]?.orgId ?? null
      : null;

    const result = await prisma.$transaction(async (tx) => {
      const courseSession = await tx.courseSession.findFirst({
        where: {
          id: input.sessionId,
          course: { slug, isPublished: true },
        },
        include: {
          course: { select: { id: true, title: true, slug: true } },
        },
      });

      if (!courseSession) {
        throw new AuthError('Selected training session was not found or is closed', 404);
      }

      if (courseSession.endDate.getTime() < Date.now()) {
        throw new AuthError('This training session has already concluded', 400);
      }

      const existingReg = await tx.courseRegistration.findFirst({
        where: {
          sessionId: courseSession.id,
          participantEmail: input.participantEmail,
          status: { not: 'CANCELLED' },
        },
        select: { id: true },
      });

      if (existingReg) {
        throw new AuthError(
          'This email address is already registered for the selected training session',
          409
        );
      }

      const activeCount = await tx.courseRegistration.count({
        where: {
          sessionId: courseSession.id,
          status: { not: 'CANCELLED' },
        },
      });

      if (activeCount >= courseSession.capacity) {
        throw new AuthError('This training session is currently full', 409);
      }

      const created = await tx.courseRegistration.create({
        data: {
          sessionId: courseSession.id,
          orgId,
          participantName: input.participantName,
          participantEmail: input.participantEmail,
          participantPhone: input.participantPhone,
          companyName: input.companyName,
          status: 'PENDING',
        },
      });

      const remainingSeats = Math.max(0, courseSession.capacity - (activeCount + 1));

      return {
        registration: created,
        courseTitle: courseSession.course.title,
        remainingSeats,
      };
    });

    await writeAuditLog({
      actorId: authSession?.user.id ?? null,
      orgId,
      action: 'COURSE_REGISTRATION_CREATED',
      entityType: 'CourseRegistration',
      entityId: result.registration.id,
      ip,
      after: {
        courseSlug: slug,
        sessionId: result.registration.sessionId,
        companyName: result.registration.companyName,
        participantEmail: result.registration.participantEmail,
      },
    });

    return NextResponse.json(
      {
        registration: {
          id: result.registration.id,
          sessionId: result.registration.sessionId,
          participantName: result.registration.participantName,
          participantEmail: result.registration.participantEmail,
          companyName: result.registration.companyName,
          status: result.registration.status,
          createdAt: result.registration.createdAt.toISOString(),
        },
        courseTitle: result.courseTitle,
        remainingSeats: result.remainingSeats,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[courses/[slug]/register POST] Failed:', err);
    return NextResponse.json(
      { error: 'Unable to submit course registration' },
      { status: 500 }
    );
  }
}
