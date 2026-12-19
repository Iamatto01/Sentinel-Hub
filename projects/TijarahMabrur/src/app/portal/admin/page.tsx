import { redirect } from 'next/navigation';
import { prisma, withTenantContext } from '@/lib/db';
import { AuthError, requireStaff } from '@/lib/rbac';
import type {
  SerializedAdminOrganisation,
  SerializedAdminUser,
  SerializedAuditLog,
  SerializedLead,
} from '@/lib/training-validation';
import { AdminConsole } from './AdminConsole';

export const dynamic = 'force-dynamic';

export default async function PortalAdminPage() {
  let session;
  try {
    session = await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);
  } catch (err) {
    if (err instanceof AuthError && err.statusCode === 401) {
      redirect('/login');
    }
    return (
      <div
        style={{
          background: '#ffffff',
          border: '1px solid var(--line)',
          borderRadius: 16,
          padding: 28,
          maxWidth: 640,
        }}
      >
        <h1 style={{ margin: '0 0 8px', fontSize: 26, color: '#991b1b' }}>Access Denied</h1>
        <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>
          The Admin Console is strictly restricted to Super Admin and TMSB Admin accounts.
        </p>
      </div>
    );
  }

  const [organisationsRaw, usersRaw, leadsRaw, logsRaw] = await Promise.all([
    withTenantContext({ isStaff: true }, async (tx) =>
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
    ),
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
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
            organisation: { select: { id: true, name: true } },
          },
        },
      },
    }),
    prisma.lead.findMany({
      orderBy: { createdAt: 'desc' },
      take: 250,
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 150,
      include: {
        actor: {
          select: {
            id: true,
            email: true,
            fullName: true,
            staffRole: true,
          },
        },
        organisation: {
          select: { id: true, name: true },
        },
      },
    }),
  ]);

  const initialOrganisations: SerializedAdminOrganisation[] = organisationsRaw.map((org) => ({
    id: org.id,
    name: org.name,
    ssmNo: org.ssmNo,
    address: org.address,
    contractStatus: org.contractStatus,
    contractExpiry: org.contractExpiry ? org.contractExpiry.toISOString() : null,
    createdAt: org.createdAt.toISOString(),
    sites: org.sites,
    counts: org._count,
  }));

  const initialUsers: SerializedAdminUser[] = usersRaw.map((u) => ({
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
  }));

  const initialLeads: SerializedLead[] = leadsRaw.map((lead) => ({
    id: lead.id,
    source: lead.source,
    companyName: lead.companyName,
    address: lead.address,
    contactName: lead.contactName,
    position: lead.position,
    phone: lead.phone,
    email: lead.email,
    message: lead.message,
    status: lead.status,
    createdAt: lead.createdAt.toISOString(),
  }));

  const initialAuditLogs: SerializedAuditLog[] = logsRaw.map((l) => ({
    id: l.id,
    action: l.action,
    entityType: l.entityType,
    entityId: l.entityId,
    ipAddress: l.ipAddress,
    beforeJson: l.beforeJson,
    afterJson: l.afterJson,
    createdAt: l.createdAt.toISOString(),
    actor: l.actor,
    organisation: l.organisation,
  }));

  return (
    <AdminConsole
      initialOrganisations={initialOrganisations}
      initialUsers={initialUsers}
      initialLeads={initialLeads}
      initialAuditLogs={initialAuditLogs}
      currentStaffRole={session.user.staffRole}
    />
  );
}
