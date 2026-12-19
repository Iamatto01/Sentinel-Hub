import { NextResponse, type NextRequest } from 'next/server';
import { writeAuditLog } from '@/lib/audit';
import { withTenantContext } from '@/lib/db';
import { AuthError, requireStaff } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import {
  createOrganisationSchema,
  type SerializedAdminOrganisation,
} from '@/lib/training-validation';

export const dynamic = 'force-dynamic';

function serializeAdminOrg(org: {
  id: string;
  name: string;
  ssmNo: string | null;
  address: string | null;
  contractStatus: string;
  contractExpiry: Date | null;
  createdAt: Date;
  sites: { id: string; name: string; address: string | null }[];
  _count: {
    memberships: number;
    machines: number;
    jobs: number;
    assessments: number;
  };
}): SerializedAdminOrganisation {
  return {
    id: org.id,
    name: org.name,
    ssmNo: org.ssmNo,
    address: org.address,
    contractStatus: org.contractStatus,
    contractExpiry: org.contractExpiry ? org.contractExpiry.toISOString() : null,
    createdAt: org.createdAt.toISOString(),
    sites: org.sites,
    counts: org._count,
  };
}

export async function GET() {
  try {
    await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);

    const organisations = await withTenantContext({ isStaff: true }, async (tx) =>
      tx.organisation.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          sites: {
            select: { id: true, name: true, address: true },
            orderBy: { name: 'asc' },
          },
          _count: {
            select: {
              memberships: true,
              machines: true,
              jobs: true,
              assessments: true,
            },
          },
        },
      })
    );

    return NextResponse.json({
      organisations: organisations.map(serializeAdminOrg),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[admin/organisations GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load organisations' }, { status: 500 });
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

    const parsed = createOrganisationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid organisation input' },
        { status: 400 }
      );
    }

    const input = parsed.data;

    const created = await withTenantContext({ isStaff: true }, async (tx) => {
      const org = await tx.organisation.create({
        data: {
          name: input.name,
          ssmNo: input.ssmNo ?? null,
          address: input.address ?? null,
          contractStatus: input.contractStatus,
          contractExpiry: input.contractExpiry ?? null,
        },
      });

      if (input.initialSiteName) {
        await tx.site.create({
          data: {
            orgId: org.id,
            name: input.initialSiteName,
            address: input.initialSiteAddress ?? null,
          },
        });
      }

      return tx.organisation.findUniqueOrThrow({
        where: { id: org.id },
        include: {
          sites: {
            select: { id: true, name: true, address: true },
            orderBy: { name: 'asc' },
          },
          _count: {
            select: {
              memberships: true,
              machines: true,
              jobs: true,
              assessments: true,
            },
          },
        },
      });
    });

    await writeAuditLog({
      actorId: session.user.id,
      orgId: created.id,
      action: 'ORGANISATION_CREATED',
      entityType: 'Organisation',
      entityId: created.id,
      ip,
      after: {
        name: created.name,
        ssmNo: created.ssmNo,
        contractStatus: created.contractStatus,
        initialSite: input.initialSiteName ?? null,
      },
    });

    return NextResponse.json(
      { organisation: serializeAdminOrg(created) },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[admin/organisations POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to create organisation' }, { status: 500 });
  }
}
