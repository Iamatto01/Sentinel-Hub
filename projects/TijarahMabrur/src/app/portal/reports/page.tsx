import { withTenantContext } from '@/lib/db';
import {
  ensureDefaultReportTemplate,
  isAdminStaff,
  JOB_INCLUDE,
  loadFileLookupForReports,
  REPORT_INCLUDE,
  serializeJob,
  serializeReportTemplate,
  serializeServiceReport,
} from '@/lib/field-service-server';
import { isStaffRole, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { ReportsWorkspace } from './ReportsWorkspace';

export const dynamic = 'force-dynamic';

export default async function PortalReportsPage() {
  const session = await requireAuth();
  const tenantCtx = resolveTenantContext(session);
  const staff = isStaffRole(session.user.staffRole);
  const admin = isAdminStaff(session.user.staffRole);

  const data = await withTenantContext(tenantCtx, async (tx) => {
    const defaultTpl = await ensureDefaultReportTemplate(tx);
    const jobWhere =
      session.user.staffRole === 'TECHNICIAN' ? { technicianId: session.user.id } : undefined;

    const [jobs, reports, templates, machines, organisations, technicians] = await Promise.all([
      tx.job.findMany({
        where: jobWhere,
        include: JOB_INCLUDE,
        orderBy: [{ scheduledAt: 'desc' }, { createdAt: 'desc' }],
      }),
      tx.serviceReport.findMany({
        include: REPORT_INCLUDE,
        orderBy: [{ updatedAt: 'desc' }],
      }),
      tx.reportTemplate.findMany({
        where: { isActive: true },
        orderBy: [{ version: 'desc' }, { createdAt: 'asc' }],
      }),
      tx.machine.findMany({
        select: {
          id: true,
          orgId: true,
          name: true,
          registrationNo: true,
          serialNo: true,
          category: true,
          machineType: true,
          capacityOrPressure: true,
          organisation: { select: { name: true } },
        },
        orderBy: [{ registrationNo: 'asc' }],
      }),
      staff
        ? tx.organisation.findMany({
            select: { id: true, name: true },
            orderBy: { name: 'asc' },
          })
        : Promise.resolve(
            session.user.memberships.map((m) => ({
              id: m.orgId,
              name: m.orgName,
            }))
          ),
      admin
        ? tx.user.findMany({
            where: { isActive: true, staffRole: { not: 'NONE' } },
            select: { id: true, fullName: true, staffRole: true },
            orderBy: { fullName: 'asc' },
          })
        : Promise.resolve([]),
    ]);

    const fileLookup = await loadFileLookupForReports(tx, reports);

    return {
      jobs: jobs.map((j) => serializeJob(j)),
      reports: reports.map((r) => serializeServiceReport(r, fileLookup)),
      templates: (templates.length > 0 ? templates : [defaultTpl]).map(serializeReportTemplate),
      machines: machines.map((m) => ({
        id: m.id,
        orgId: m.orgId,
        organisationName: m.organisation.name,
        name: m.name,
        registrationNo: m.registrationNo,
        serialNo: m.serialNo,
        category: m.category,
        machineType: m.machineType,
        capacityOrPressure: m.capacityOrPressure,
      })),
      organisations,
      technicians,
    };
  });

  return (
    <ReportsWorkspace
      initialJobs={data.jobs}
      initialReports={data.reports}
      templates={data.templates}
      machines={data.machines}
      organisations={data.organisations}
      technicians={data.technicians}
      isStaff={staff}
      isAdmin={admin}
      currentUserId={session.user.id}
      currentUserName={session.user.fullName}
    />
  );
}
