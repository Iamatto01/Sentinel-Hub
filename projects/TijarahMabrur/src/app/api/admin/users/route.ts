import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { hashPassword } from '@/lib/auth-crypto';
import { prisma } from '@/lib/db';
import { AuthError, requireStaff } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import {
  createAdminUserSchema,
  type SerializedAdminUser,
} from '@/lib/training-validation';

export const dynamic = 'force-dynamic';

const SAFE_USER_SELECT = {
  id: true,
  email: true,
  fullName: true,
  phone: true,
  staffRole: true,
  totpEnabled: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  memberships: {
    select: {
      id: true,
      orgId: true,
      role: true,
      organisation: {
        select: { id: true, name: true },
      },
    },
  },
} as const;

function serializeUser(u: {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  staffRole: SerializedAdminUser['staffRole'];
  totpEnabled: boolean;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  memberships: {
    id: string;
    orgId: string;
    role: SerializedAdminUser['memberships'][number]['role'];
    organisation: { id: string; name: string };
  }[];
}): SerializedAdminUser {
  return {
    id: u.id,
    email: u.email,
    fullName: u.fullName,
    phone: u.phone,
    staffRole: u.staffRole,
    totpEnabled: u.totpEnabled,
    isActive: u.isActive,
    lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
    createdAt: u.createdAt.toISOString(),
    memberships: u.memberships.map((m) => ({
      id: m.id,
      orgId: m.orgId,
      orgName: m.organisation.name,
      role: m.role,
    })),
  };
}

export async function GET() {
  try {
    await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);

    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: SAFE_USER_SELECT,
    });

    return NextResponse.json({
      users: users.map(serializeUser),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[admin/users GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load users' }, { status: 500 });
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

    const parsed = createAdminUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid user input' },
        { status: 400 }
      );
    }

    const input = parsed.data;

    if (input.staffRole === 'SUPER_ADMIN' && session.user.staffRole !== 'SUPER_ADMIN') {
      throw new AuthError('Only Super Admin can create Super Admin accounts', 403);
    }

    const existing = await prisma.user.findUnique({
      where: { email: input.email },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { error: `A user with email "${input.email}" already exists` },
        { status: 409 }
      );
    }

    if (input.orgId) {
      const org = await prisma.organisation.findUnique({
        where: { id: input.orgId },
        select: { id: true },
      });
      if (!org) {
        return NextResponse.json(
          { error: 'Selected organisation was not found' },
          { status: 404 }
        );
      }
    }

    const passwordHash = await hashPassword(input.password);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: input.email,
          passwordHash,
          fullName: input.fullName,
          phone: input.phone ?? null,
          staffRole: input.staffRole,
          isActive: input.isActive,
        },
        select: { id: true },
      });

      if (input.orgId) {
        await tx.membership.create({
          data: {
            userId: user.id,
            orgId: input.orgId,
            role: input.clientRole,
          },
        });
      }

      return tx.user.findUniqueOrThrow({
        where: { id: user.id },
        select: SAFE_USER_SELECT,
      });
    });

    await writeAuditLog({
      actorId: session.user.id,
      orgId: input.orgId ?? null,
      action: 'USER_INVITED_CREATED',
      entityType: 'User',
      entityId: created.id,
      ip,
      after: {
        email: created.email,
        fullName: created.fullName,
        staffRole: created.staffRole,
        orgId: input.orgId ?? null,
        clientRole: input.orgId ? input.clientRole : null,
      },
    });

    return NextResponse.json(
      { user: serializeUser(created) },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[admin/users POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to create user' }, { status: 500 });
  }
}
