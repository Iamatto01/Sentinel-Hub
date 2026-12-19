import { withTenantContext } from '@/lib/db';
import {
  CALIBRATION_INCLUDE,
  serializeCalibrationCert,
} from '@/lib/field-service-server';
import { isStaffRole, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { CalibrationWorkspace } from './CalibrationWorkspace';

export const dynamic = 'force-dynamic';

export default async function PortalCalibrationPage() {
  const session = await requireAuth();
  const tenantCtx = resolveTenantContext(session);
  const staff = isStaffRole(session.user.staffRole);

  const data = await withTenantContext(tenantCtx, async (tx) => {
    const [certs, machines, jobs, organisations] = await Promise.all([
      tx.calibrationCert.findMany({
        include: CALIBRATION_INCLUDE,
        orderBy: [{ calibratedAt: 'desc' }, { createdAt: 'desc' }],
      }),
      tx.machine.findMany({
        select: {
          id: true,
          orgId: true,
          name: true,
          registrationNo: true,
          serialNo: true,
          organisation: { select: { name: true } },
        },
        orderBy: [{ registrationNo: 'asc' }],
      }),
      tx.job.findMany({
        where: { status: { in: ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED'] } },
        select: { id: true, orgId: true, jobNo: true },
        orderBy: { scheduledAt: 'desc' },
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
    ]);

    return {
      certificates: certs.map((c) => serializeCalibrationCert(c)),
      machines: machines.map((m) => ({
        id: m.id,
        orgId: m.orgId,
        organisationName: m.organisation.name,
        name: m.name,
        registrationNo: m.registrationNo,
        serialNo: m.serialNo,
      })),
      jobs,
      organisations,
    };
  });

  return (
    <CalibrationWorkspace
      initialCertificates={data.certificates}
      machines={data.machines}
      jobs={data.jobs}
      organisations={data.organisations}
      isStaff={staff}
    />
  );
}
