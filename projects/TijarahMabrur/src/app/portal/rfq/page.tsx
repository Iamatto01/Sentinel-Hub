import { redirect } from 'next/navigation';
import { AuthError, requireStaff } from '@/lib/rbac';
import { getV5PortalData } from '@/lib/v5-rfq-server';
import { V5Workspace } from './V5Workspace';

export const dynamic = 'force-dynamic';

export default async function PortalRfqPage() {
  let session;
  try {
    session = await requireStaff();
  } catch (err) {
    if (err instanceof AuthError) {
      redirect('/portal');
    }
    throw err;
  }

  const data = await getV5PortalData();
  const canDelete =
    session.user.staffRole === 'SUPER_ADMIN' || session.user.staffRole === 'TMSB_ADMIN';

  return (
    <V5Workspace
      initialRfqs={data.rfqs}
      initialContacts={data.contacts}
      initialDashboard={data.dashboard}
      canDelete={canDelete}
      currentUserName={session.user.fullName}
    />
  );
}
