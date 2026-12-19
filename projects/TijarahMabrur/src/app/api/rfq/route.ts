import { NextResponse, type NextRequest } from 'next/server';
import type { Prisma } from '@prisma/client';
import { writeAuditLog } from '@/lib/audit';
import { prisma } from '@/lib/db';
import { AuthError, requireStaff } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import { createDefaultRfqDetails, upsertRfqSchema } from '@/lib/v5-rfq';
import {
  computeRecordTotals,
  generateNextRfqNo,
  getV5PortalData,
  serializeRfq,
} from '@/lib/v5-rfq-server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireStaff();
    const data = await getV5PortalData();

    const sp = req.nextUrl.searchParams;
    const stage = sp.get('stage')?.toUpperCase();
    const q = sp.get('q')?.trim().toLowerCase() || '';
    const openBy = sp.get('openBy')?.trim() || '';

    const filtered = data.rfqs.filter((r) => {
      if (stage && stage !== 'ALL' && r.stage !== stage) return false;
      if (openBy && r.openBy !== openBy) return false;
      if (q) {
        const hay = [
          r.rfqNo,
          r.clientName,
          r.jobCode,
          r.jobTitle,
          r.location ?? '',
          r.state ?? '',
          r.jobStatus,
          r.introducer,
          r.openBy,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return NextResponse.json({
      rfqs: filtered,
      dashboard: data.dashboard,
      contactsCount: data.contacts.length,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[api/rfq GET] Failed:', err);
    return NextResponse.json({ error: 'Unable to load V5 RFQ records' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireStaff();
    const ip = getClientIp(req);

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const parsed = upsertRfqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid RFQ input' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const rfqNo = input.rfqNo || (await generateNextRfqNo());
    const details = input.details ?? createDefaultRfqDetails();

    const financials = computeRecordTotals({
      details,
      discountRate: input.discountRate,
      depositRate: input.depositRate,
      introducerCommRate: input.introducerCommRate,
      salesCommRate: input.salesCommRate,
      teamworkCommRate: input.teamworkCommRate,
      manualQuoteAmount: input.manualQuoteAmount,
    });

    const parsedDate = input.rfqDate ? new Date(input.rfqDate) : new Date();
    const rfqDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    const created = await prisma.rfqRecord.create({
      data: {
        rfqNo,
        stage: input.stage,
        clientName: input.clientName,
        jobCode: input.jobCode,
        jobTitle: input.jobTitle,
        location: input.location ?? null,
        state: input.state ?? null,
        personInCharge: input.personInCharge ?? null,
        contactNumber: input.contactNumber ?? null,
        email: input.email ?? null,
        introducer: input.introducer,
        source: input.source,
        openBy: input.openBy,
        jobStatus: input.jobStatus,
        priority: input.priority,
        rfqDate,
        folderUrl: input.folderUrl ?? null,
        unitPmt: input.unitPmt,
        unitPma: input.unitPma,
        unitPmd: input.unitPmd,
        unitGeneral: input.unitGeneral,
        unitOther: input.unitOther,
        discountRate: input.discountRate,
        depositRate: input.depositRate,
        paymentStatus: input.paymentStatus ?? null,
        paymentDate: input.paymentDate ?? null,
        introducerCommRate: input.introducerCommRate,
        salesCommRate: input.salesCommRate,
        teamworkCommRate: input.teamworkCommRate,
        totalQuote: financials.totalQuote,
        totalCost: financials.totalCost,
        totalCommission: financials.totalCommission,
        netProfit: financials.companyNetProfit,
        detailsJson: details as unknown as Prisma.InputJsonValue,
        createdById: session.user.id,
        updatedById: session.user.id,
      },
    });

    await writeAuditLog({
      actorId: session.user.id,
      action: 'RFQ_CREATED',
      entityType: 'RfqRecord',
      entityId: created.id,
      ip,
      after: { rfqNo: created.rfqNo, stage: created.stage, clientName: created.clientName },
    });

    return NextResponse.json({ rfq: serializeRfq(created) }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[api/rfq POST] Failed:', err);
    return NextResponse.json({ error: 'Unable to create RFQ record' }, { status: 500 });
  }
}
