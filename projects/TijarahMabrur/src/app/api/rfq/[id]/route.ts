import { NextResponse, type NextRequest } from 'next/server';
import type { Prisma } from '@prisma/client';
import { writeAuditLog } from '@/lib/audit';
import { prisma } from '@/lib/db';
import { AuthError, requireStaff } from '@/lib/rbac';
import { getClientIp } from '@/lib/request-helpers';
import { parseRfqDetails, patchRfqSchema } from '@/lib/v5-rfq';
import { computeRecordTotals, serializeRfq } from '@/lib/v5-rfq-server';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireStaff();
    const { id } = await context.params;
    const row = await prisma.rfqRecord.findUnique({ where: { id } });
    if (!row) {
      return NextResponse.json({ error: 'RFQ record not found' }, { status: 404 });
    }
    return NextResponse.json({ rfq: serializeRfq(row) });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to load RFQ record' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireStaff();
    const ip = getClientIp(req);
    const { id } = await context.params;

    const existing = await prisma.rfqRecord.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'RFQ record not found' }, { status: 404 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const parsed = patchRfqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid RFQ update' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const nextDetails = input.details ?? parseRfqDetails(existing.detailsJson);
    const nextDiscount = input.discountRate ?? existing.discountRate;
    const nextDeposit = input.depositRate ?? existing.depositRate;
    const nextIntroComm = input.introducerCommRate ?? existing.introducerCommRate;
    const nextSalesComm = input.salesCommRate ?? existing.salesCommRate;
    const nextTeamComm = input.teamworkCommRate ?? existing.teamworkCommRate;

    const shouldRecalc =
      input.details !== undefined ||
      input.discountRate !== undefined ||
      input.depositRate !== undefined ||
      input.introducerCommRate !== undefined ||
      input.salesCommRate !== undefined ||
      input.teamworkCommRate !== undefined ||
      input.manualQuoteAmount !== undefined;

    const financials = shouldRecalc
      ? computeRecordTotals({
          details: nextDetails,
          discountRate: nextDiscount,
          depositRate: nextDeposit,
          introducerCommRate: nextIntroComm,
          salesCommRate: nextSalesComm,
          teamworkCommRate: nextTeamComm,
          manualQuoteAmount: input.manualQuoteAmount ?? existing.totalQuote,
        })
      : null;

    let nextDate = existing.rfqDate;
    if (input.rfqDate) {
      const d = new Date(input.rfqDate);
      if (!Number.isNaN(d.getTime())) nextDate = d;
    }

    const updated = await prisma.rfqRecord.update({
      where: { id: existing.id },
      data: {
        stage: input.stage,
        jobStatus: input.jobStatus,
        priority: input.priority,
        rfqNo: input.rfqNo,
        clientName: input.clientName,
        jobCode: input.jobCode,
        jobTitle: input.jobTitle,
        location: input.location,
        state: input.state,
        personInCharge: input.personInCharge,
        contactNumber: input.contactNumber,
        email: input.email,
        introducer: input.introducer,
        source: input.source,
        openBy: input.openBy,
        rfqDate: nextDate,
        folderUrl: input.folderUrl,
        unitPmt: input.unitPmt,
        unitPma: input.unitPma,
        unitPmd: input.unitPmd,
        unitGeneral: input.unitGeneral,
        unitOther: input.unitOther,
        discountRate: nextDiscount,
        depositRate: nextDeposit,
        paymentStatus: input.paymentStatus,
        paymentDate: input.paymentDate,
        introducerCommRate: nextIntroComm,
        salesCommRate: nextSalesComm,
        teamworkCommRate: nextTeamComm,
        totalQuote: financials ? financials.totalQuote : existing.totalQuote,
        totalCost: financials ? financials.totalCost : existing.totalCost,
        totalCommission: financials ? financials.totalCommission : existing.totalCommission,
        netProfit: financials ? financials.companyNetProfit : existing.netProfit,
        detailsJson: nextDetails as unknown as Prisma.InputJsonValue,
        updatedById: session.user.id,
      },
    });

    await writeAuditLog({
      actorId: session.user.id,
      action: 'RFQ_UPDATED',
      entityType: 'RfqRecord',
      entityId: updated.id,
      ip,
      before: { stage: existing.stage, jobStatus: existing.jobStatus, totalQuote: existing.totalQuote },
      after: { stage: updated.stage, jobStatus: updated.jobStatus, totalQuote: updated.totalQuote },
    });

    return NextResponse.json({ rfq: serializeRfq(updated) });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('[api/rfq/:id PATCH] Failed:', err);
    return NextResponse.json({ error: 'Unable to update RFQ record' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireStaff(['SUPER_ADMIN', 'TMSB_ADMIN']);
    const ip = getClientIp(req);
    const { id } = await context.params;

    const existing = await prisma.rfqRecord.findUnique({
      where: { id },
      select: { id: true, rfqNo: true, clientName: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'RFQ record not found' }, { status: 404 });
    }

    await prisma.rfqRecord.delete({ where: { id: existing.id } });

    await writeAuditLog({
      actorId: session.user.id,
      action: 'RFQ_DELETED',
      entityType: 'RfqRecord',
      entityId: existing.id,
      ip,
      before: existing,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Unable to delete RFQ record' }, { status: 500 });
  }
}
