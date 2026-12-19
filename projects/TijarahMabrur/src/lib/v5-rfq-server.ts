import type { ClientContact, RfqRecord } from '@prisma/client';
import { prisma } from './db';
import {
  calculateRfqFinancials,
  createDefaultRfqDetails,
  parseRfqDetails,
  RFQ_STAGES,
  V5_OPEN_BY,
  type RfqDetails,
  type RfqStageValue,
} from './v5-rfq';

export interface SerializedRfq {
  id: string;
  rfqNo: string;
  stage: RfqStageValue;
  clientName: string;
  jobCode: string;
  jobTitle: string;
  location: string | null;
  state: string | null;
  personInCharge: string | null;
  contactNumber: string | null;
  email: string | null;
  introducer: string;
  source: string;
  openBy: string;
  jobStatus: string;
  priority: string;
  rfqDate: string;
  folderUrl: string | null;
  unitPmt: number;
  unitPma: number;
  unitPmd: number;
  unitGeneral: number;
  unitOther: number;
  discountRate: number;
  depositRate: number;
  paymentStatus: string | null;
  paymentDate: string | null;
  introducerCommRate: number;
  salesCommRate: number;
  teamworkCommRate: number;
  totalQuote: number;
  totalCost: number;
  totalCommission: number;
  netProfit: number;
  details: RfqDetails;
  updatedAt: string;
}

export interface SerializedContact {
  id: string;
  name: string | null;
  mobileNumber: string | null;
  email: string | null;
  companyName: string;
  location: string | null;
  state: string | null;
  mapLink: string | null;
}

export interface V5BreakdownItem {
  label: string;
  count: number;
  pct: number;
}

export interface V5DashboardSummary {
  year: number;
  targetAmount: number;
  stages: Record<RfqStageValue, { count: number; amount: number }>;
  totalLeadCount: number;
  totalLeadAmount: number;
  totalCommission: number;
  totalCost: number;
  totalNetProfit: number;
  openBySummary: Array<{ name: string; count: number; amount: number }>;
  byIntroducer: V5BreakdownItem[];
  bySource: V5BreakdownItem[];
  byJobCode: V5BreakdownItem[];
  byState: V5BreakdownItem[];
}

export function serializeRfq(row: RfqRecord): SerializedRfq {
  return {
    id: row.id,
    rfqNo: row.rfqNo,
    stage: row.stage as RfqStageValue,
    clientName: row.clientName,
    jobCode: row.jobCode,
    jobTitle: row.jobTitle,
    location: row.location,
    state: row.state,
    personInCharge: row.personInCharge,
    contactNumber: row.contactNumber,
    email: row.email,
    introducer: row.introducer,
    source: row.source,
    openBy: row.openBy,
    jobStatus: row.jobStatus,
    priority: row.priority,
    rfqDate: row.rfqDate.toISOString().slice(0, 10),
    folderUrl: row.folderUrl,
    unitPmt: row.unitPmt,
    unitPma: row.unitPma,
    unitPmd: row.unitPmd,
    unitGeneral: row.unitGeneral,
    unitOther: row.unitOther,
    discountRate: row.discountRate,
    depositRate: row.depositRate,
    paymentStatus: row.paymentStatus,
    paymentDate: row.paymentDate,
    introducerCommRate: row.introducerCommRate,
    salesCommRate: row.salesCommRate,
    teamworkCommRate: row.teamworkCommRate,
    totalQuote: row.totalQuote,
    totalCost: row.totalCost,
    totalCommission: row.totalCommission,
    netProfit: row.netProfit,
    details: row.detailsJson ? parseRfqDetails(row.detailsJson) : createDefaultRfqDetails(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function serializeContact(row: ClientContact): SerializedContact {
  return {
    id: row.id,
    name: row.name,
    mobileNumber: row.mobileNumber,
    email: row.email,
    companyName: row.companyName,
    location: row.location,
    state: row.state,
    mapLink: row.mapLink,
  };
}

export function buildV5Dashboard(records: SerializedRfq[]): V5DashboardSummary {
  const stages = Object.fromEntries(
    RFQ_STAGES.map((st) => [st, { count: 0, amount: 0 }])
  ) as Record<RfqStageValue, { count: number; amount: number }>;

  let totalLeadAmount = 0;
  let totalCommission = 0;
  let totalCost = 0;
  let totalNetProfit = 0;

  const openByMap = new Map<string, { count: number; amount: number }>();
  for (const member of V5_OPEN_BY) {
    openByMap.set(member, { count: 0, amount: 0 });
  }

  const introducerMap = new Map<string, number>();
  const sourceMap = new Map<string, number>();
  const jobCodeMap = new Map<string, number>();
  const stateMap = new Map<string, number>();

  for (const r of records) {
    stages[r.stage].count += 1;
    stages[r.stage].amount += r.totalQuote;
    totalLeadAmount += r.totalQuote;
    totalCommission += r.totalCommission;
    totalCost += r.totalCost;
    totalNetProfit += r.netProfit;

    const owner = openByMap.get(r.openBy) ?? { count: 0, amount: 0 };
    owner.count += 1;
    owner.amount += r.totalQuote;
    openByMap.set(r.openBy, owner);

    const intro = (r.introducer || '').trim() || '-';
    introducerMap.set(intro, (introducerMap.get(intro) ?? 0) + 1);

    const src = (r.source || '').trim() || '-';
    sourceMap.set(src, (sourceMap.get(src) ?? 0) + 1);

    const jcode = (r.jobCode || '').trim() || '-';
    jobCodeMap.set(jcode, (jobCodeMap.get(jcode) ?? 0) + 1);

    const rawState = (r.state || '').trim();
    if (rawState && rawState !== '-') {
      const normalizedState =
        rawState.toLowerCase() === 'n.sembilan' ? 'N. Sembilan' : rawState;
      stateMap.set(normalizedState, (stateMap.get(normalizedState) ?? 0) + 1);
    }
  }

  const toBreakdown = (map: Map<string, number>): V5BreakdownItem[] => {
    const entries = Array.from(map.entries()).map(([label, count]) => ({ label, count }));
    const total = entries.reduce((sum, item) => sum + item.count, 0) || 1;
    return entries
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
      .map((item) => ({
        label: item.label,
        count: item.count,
        pct: Math.round((item.count / total) * 1000) / 10,
      }));
  };

  const openBySummary = Array.from(openByMap.entries()).map(([name, val]) => ({
    name,
    count: val.count,
    amount: Math.round(val.amount * 100) / 100,
  }));

  return {
    year: 2026,
    targetAmount: 1_000_000,
    stages,
    totalLeadCount: records.length,
    totalLeadAmount: Math.round(totalLeadAmount * 100) / 100,
    totalCommission: Math.round(totalCommission * 100) / 100,
    totalCost: Math.round(totalCost * 100) / 100,
    totalNetProfit: Math.round(totalNetProfit * 100) / 100,
    openBySummary,
    byIntroducer: toBreakdown(introducerMap),
    bySource: toBreakdown(sourceMap),
    byJobCode: toBreakdown(jobCodeMap),
    byState: toBreakdown(stateMap),
  };
}

export async function getV5PortalData() {
  const [rfqRows, contactRows] = await Promise.all([
    prisma.rfqRecord.findMany({
      orderBy: [{ rfqDate: 'desc' }, { createdAt: 'desc' }],
    }),
    prisma.clientContact.findMany({
      orderBy: [{ companyName: 'asc' }, { name: 'asc' }],
    }),
  ]);

  const rfqs = rfqRows.map(serializeRfq);
  const contacts = contactRows.map(serializeContact);
  const dashboard = buildV5Dashboard(rfqs);

  return { rfqs, contacts, dashboard };
}

export async function generateNextRfqNo(): Promise<string> {
  const yearPrefix = `RFQ-${String(new Date().getFullYear()).slice(-2)}`;
  const rows = await prisma.rfqRecord.findMany({
    where: { rfqNo: { startsWith: yearPrefix } },
    select: { rfqNo: true },
  });
  let maxSeq = 310;
  for (const r of rows) {
    const numPart = Number.parseInt(r.rfqNo.replace(/^\D+\d{2}/, ''), 10);
    if (Number.isFinite(numPart) && numPart > maxSeq) {
      maxSeq = numPart;
    }
  }
  return `${yearPrefix}${String(maxSeq + 1).padStart(3, '0')}`;
}

export function computeRecordTotals(params: {
  details: RfqDetails;
  discountRate: number;
  depositRate: number;
  introducerCommRate: number;
  salesCommRate: number;
  teamworkCommRate: number;
  manualQuoteAmount?: number;
}) {
  return calculateRfqFinancials({
    quoteItems: params.details.quoteItems,
    supplierCosts: params.details.supplierCosts,
    companyCosts: params.details.companyCosts,
    discountRate: params.discountRate,
    depositRate: params.depositRate,
    introducerCommRate: params.introducerCommRate,
    salesCommRate: params.salesCommRate,
    teamworkCommRate: params.teamworkCommRate,
    manualQuoteAmount: params.manualQuoteAmount,
  });
}
