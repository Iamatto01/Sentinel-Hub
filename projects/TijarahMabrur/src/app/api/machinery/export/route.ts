import { NextResponse, type NextRequest } from 'next/server';
import { queryMachineryForTenant } from '@/lib/machinery-service';
import { sanitizeCsvCell } from '@/lib/machinery-validation';
import { AuthError, isStaffRole, requireAuth, resolveTenantContext } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth();
    const tenantCtx = resolveTenantContext(session);
    const sp = req.nextUrl.searchParams;

    const { machines } = await queryMachineryForTenant(tenantCtx, {
      category: sp.get('category'),
      q: sp.get('q'),
      status: sp.get('status'),
      orgIdFilter: isStaffRole(session.user.staffRole) ? sp.get('orgId') : null,
    });

    const headers = [
      'Category',
      'Registration No.',
      'Machinery Name',
      'Type',
      'Serial No.',
      'Location',
      'Maker',
      'Model',
      'Year',
      'Capacity / Pressure',
      'In Use',
      'CF Expiry Date',
      'Expiry Status',
      'Days Remaining',
      'Files Count',
    ];

    const lines = [
      headers.map(sanitizeCsvCell).join(','),
      ...machines.map((m) =>
        [
          m.category,
          m.registrationNo,
          m.name,
          m.machineType,
          m.serialNo,
          m.siteName ?? '',
          m.maker ?? '',
          m.model ?? '',
          m.manufactureYear ?? '',
          m.capacityOrPressure ?? '',
          m.inUse ? 'In Use' : 'Not In Use',
          m.cfExpiryDate ?? '',
          m.expiry.status,
          m.expiry.daysRemaining ?? '',
          m.documents.length,
        ]
          .map(sanitizeCsvCell)
          .join(',')
      ),
    ];

    return new NextResponse(lines.join('\r\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="machinery-register.csv"',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[machinery/export GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to export machinery CSV' }, { status: 500 });
  }
}
