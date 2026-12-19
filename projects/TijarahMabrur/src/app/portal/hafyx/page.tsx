import { withTenantContext } from '@/lib/db';
import { isStaffRole, requireAuth, resolveTenantContext } from '@/lib/rbac';
import { canAdminOrgRecord } from '@/lib/request-helpers';
import {
  ASSESSMENT_INCLUDE,
  listAssignableUsersForOrg,
  serializeAssessment,
} from '@/app/api/hirarc/_service';
import { HafyxWorkspace } from './HafyxWorkspace';

export const dynamic = 'force-dynamic';

export default async function HafyxPortalPage() {
  const session = await requireAuth();
  const tenantCtx = resolveTenantContext(session);
  const staff = isStaffRole(session.user.staffRole);

  const [{ assessments, assignableUsers }, organisations] = await Promise.all([
    withTenantContext(tenantCtx, async (tx) => {
      const rows = await tx.assessment.findMany({
        include: ASSESSMENT_INCLUDE,
        orderBy: { updatedAt: 'desc' },
      });
      const users = await listAssignableUsersForOrg(tx, tenantCtx.orgId);
      return { assessments: rows, assignableUsers: users };
    }),
    staff
      ? withTenantContext({ isStaff: true }, (tx) =>
          tx.organisation.findMany({
            select: { id: true, name: true },
            orderBy: { name: 'asc' },
          })
        )
      : Promise.resolve(
          session.user.memberships.map((m) => ({
            id: m.orgId,
            name: m.orgName,
          }))
        ),
  ]);

  const serialized = assessments.map(serializeAssessment);
  const defaultOrgId =
    session.activeOrgId ?? session.user.memberships[0]?.orgId ?? organisations[0]?.id ?? '';

  const canReviewOrApprove =
    staff ||
    session.user.memberships.some((m) => m.role === 'CLIENT_ADMIN') ||
    (defaultOrgId ? canAdminOrgRecord(session, defaultOrgId) : false);

  return (
    <HafyxWorkspace
      initialAssessments={serialized}
      assignableUsers={assignableUsers}
      organisations={organisations}
      defaultOrgId={defaultOrgId}
      currentUserName={session.user.fullName}
      isStaff={staff}
      canReviewOrApprove={canReviewOrApprove}
    />
  );
}
