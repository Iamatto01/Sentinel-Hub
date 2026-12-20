import { z } from 'zod';

export const RFQ_STAGES = ['RFQ', 'QUO', 'PO', 'INV', 'PYMT', 'KIV', 'LOST'] as const;
export type RfqStageValue = (typeof RFQ_STAGES)[number];

export const RFQ_STAGE_META: Record<
  RfqStageValue,
  { label: string; fullTitle: string; accent: string; bg: string }
> = {
  RFQ: { label: 'RFQ', fullTitle: 'RFQ (Request For Quotation)', accent: '#2563eb', bg: '#eff6ff' },
  QUO: { label: 'QUO', fullTitle: 'QUO (Quotation Sent)', accent: '#7c3aed', bg: '#f5f3ff' },
  PO: { label: 'PO', fullTitle: 'PO (Purchase Order)', accent: '#0891b2', bg: '#ecfeff' },
  INV: { label: 'INV', fullTitle: 'INV (Invoice)', accent: '#d97706', bg: '#fffbeb' },
  PYMT: { label: 'PYMT', fullTitle: 'PYMT (Payment Received)', accent: '#16a34a', bg: '#f0fdf4' },
  KIV: { label: 'KIV', fullTitle: 'KIV (Keep In View)', accent: '#64748b', bg: '#f8fafc' },
  LOST: { label: 'LOST', fullTitle: 'LOST (Unsuccessful)', accent: '#dc2626', bg: '#fef2f2' },
};

export const V5_JOB_CODES = [
  'DOSH',
  'Assessment',
  'Training',
  'OSHC',
  'EPCC',
  'PPEai',
  'Asset (PKNS)',
] as const;

export const V5_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'] as const;

export const V5_SOURCES = [
  'TMSB',
  'ADV',
  'MFASB',
  'SPECTRO',
  'NUTECH',
  'EXPERT',
  'AIIS',
  'NACM',
  'ATLANTIC STEAM',
  'SAFEAIR',
] as const;

export const V5_OPEN_BY = [
  'Shalihin',
  'Leena',
  'Salihah',
  'Syukri',
  'Shahrul',
  'Aiman',
  'A. Hafiz',
  'Doc',
] as const;

export const V5_INTRODUCERS = [
  '-',
  'Mr. Mah',
  'Nisa',
  'Shahrul JG',
  'S. Kaswadi',
  'A. Hafiz',
  'Captain',
  'Dillon',
  'Abg.Samsuri',
  'Tuan Arif',
  'Faiz Bokhadi',
  'Doc',
  'Adib',
  'Zed',
  'Syukri',
  'Sharifah',
] as const;

export const V5_STATES = [
  'Kuala Lumpur',
  'Selangor',
  'N. Sembilan',
  'Melaka',
  'Johor',
  'Perak',
  'P. Pinang',
  'Kedah',
  'Perlis',
  'Pahang',
  'Terengganu',
  'Kelantan',
  'Sabah',
  'Sarawak',
  'Putrajaya',
] as const;

export const V5_JOB_STATUSES = [
  'NEW TASK',
  'Site visit',
  'Presentation',
  'Required more details',
  'Waiting info from client',
  'Waiting document from client',
  'All info & documents obtained',
  'Review, summary, sourcing & costing',
  'Ready to discuss',
  'Pending issue',
  'Ready to quote',
  'Quotation sent',
  'Quotation received',
  'Quotation not reviewed yet',
  'Quotation on discussion',
  'Quote amendment needed',
  'Quote amendment sent',
  'Request for discount',
  'BOSS to call!',
  'Quotation waiting for approval',
  'PO on progress...',
  'PO OBTAINED!',
  'Unsuccessfull',
  'Waiting for deposit',
  'Work on arrangement',
  'Arrangement set!',
  'Calender updated',
  'Work in progress...',
  'ALERT! work have issue...',
  'RESUME work...',
  'Work done!',
  'Waiting for report...',
  'Report in progress...',
  'Reports done!',
  'Reports sent!',
  'Invoice sent',
  'Report & invoice sent',
  'Follow up payment',
  'Payment received',
  'Submit HQ',
  'Waiting for supplier quo',
  'Arrange HT',
] as const;

export const V5_TEAMWORK_MEMBERS = [
  'Shalihin',
  'Leena',
  'Salihah',
  'Syukri',
  'Shahrul',
  'Aiman',
  'Doc',
  'Hafiz',
  'Infaq',
] as const;

export const V5_DEFAULT_QUOTE_FIXED_ITEMS = [
  'Accomodation & Manpower',
  'Mob Demob & Transportation',
] as const;

export const V5_DEFAULT_COMPANY_COST_FIXED_ITEMS = [
  'Manpower',
  'Mob Demob & Transportation',
  'Accomodation (Homestay / Hotel)',
  'Outstation allowance',
  'Entertainment (Claim)',
] as const;

export const rfqLineItemSchema = z.object({
  id: z.string().min(1).max(64),
  item: z.string().max(300),
  qty: z.number().min(0).default(1),
  price: z.number().min(0).default(0),
  day: z.number().min(0).default(1),
  payment: z.string().max(80).optional(),
  date: z.string().max(40).optional(),
  fixed: z.boolean().optional(),
});

export type RfqLineItem = z.infer<typeof rfqLineItemSchema>;

export const rfqDetailsSchema = z.object({
  issues: z.array(z.string().max(400)).default([]),
  progressUpdates: z.array(z.string().max(400)).default([]),
  summaryRemarks: z.array(z.string().max(400)).default([]),
  summaryImages: z.array(z.string().max(600_000)).max(10).default([]),
  terms: z.array(z.string().max(400)).default(['', '', '', '', '']),
  quoteItems: z.array(rfqLineItemSchema).default([]),
  supplierCosts: z.array(rfqLineItemSchema).default([]),
  companyCosts: z.array(rfqLineItemSchema).default([]),
});

export type RfqDetails = z.infer<typeof rfqDetailsSchema>;

export const upsertRfqSchema = z.object({
  rfqNo: z.string().trim().min(2).max(40).optional(),
  stage: z.enum(RFQ_STAGES).default('RFQ'),
  clientName: z.string().trim().min(1, 'Client Name is required').max(200),
  jobCode: z.string().trim().min(1).max(60).default('DOSH'),
  jobTitle: z.string().trim().max(200).default(''),
  location: z.string().trim().max(160).optional().nullable(),
  state: z.string().trim().max(80).optional().nullable(),
  personInCharge: z.string().trim().max(120).optional().nullable(),
  contactNumber: z.string().trim().max(60).optional().nullable(),
  email: z.string().trim().max(160).optional().nullable(),
  introducer: z.string().trim().max(80).default('-'),
  source: z.string().trim().max(80).default('TMSB'),
  openBy: z.string().trim().max(80).default('Leena'),
  jobStatus: z.string().trim().max(120).default('NEW TASK'),
  priority: z.string().trim().max(40).default('Low'),
  rfqDate: z.string().trim().optional(),
  folderUrl: z.string().trim().max(500).optional().nullable(),

  unitPmt: z.number().int().min(0).default(0),
  unitPma: z.number().int().min(0).default(0),
  unitPmd: z.number().int().min(0).default(0),
  unitGeneral: z.number().int().min(0).default(0),
  unitOther: z.number().int().min(0).default(0),

  discountRate: z.number().min(0).max(1).default(0),
  depositRate: z.number().min(0).max(1).default(0),
  paymentStatus: z.string().trim().max(80).optional().nullable(),
  paymentDate: z.string().trim().max(40).optional().nullable(),
  introducerCommRate: z.number().min(0).max(1).default(0),
  salesCommRate: z.number().min(0).max(1).default(0),
  teamworkCommRate: z.number().min(0).max(1).default(0),

  manualQuoteAmount: z.number().min(0).optional(),

  details: rfqDetailsSchema.optional(),
});

export const patchRfqSchema = z.object({
  stage: z.enum(RFQ_STAGES).optional(),
  jobStatus: z.string().trim().max(120).optional(),
  priority: z.string().trim().max(40).optional(),
  rfqNo: z.string().trim().min(2).max(40).optional(),
  clientName: z.string().trim().min(1).max(200).optional(),
  jobCode: z.string().trim().min(1).max(60).optional(),
  jobTitle: z.string().trim().max(200).optional(),
  location: z.string().trim().max(160).optional().nullable(),
  state: z.string().trim().max(80).optional().nullable(),
  personInCharge: z.string().trim().max(120).optional().nullable(),
  contactNumber: z.string().trim().max(60).optional().nullable(),
  email: z.string().trim().max(160).optional().nullable(),
  introducer: z.string().trim().max(80).optional(),
  source: z.string().trim().max(80).optional(),
  openBy: z.string().trim().max(80).optional(),
  rfqDate: z.string().trim().optional(),
  folderUrl: z.string().trim().max(500).optional().nullable(),
  unitPmt: z.number().int().min(0).optional(),
  unitPma: z.number().int().min(0).optional(),
  unitPmd: z.number().int().min(0).optional(),
  unitGeneral: z.number().int().min(0).optional(),
  unitOther: z.number().int().min(0).optional(),
  discountRate: z.number().min(0).max(1).optional(),
  depositRate: z.number().min(0).max(1).optional(),
  paymentStatus: z.string().trim().max(80).optional().nullable(),
  paymentDate: z.string().trim().max(40).optional().nullable(),
  introducerCommRate: z.number().min(0).max(1).optional(),
  salesCommRate: z.number().min(0).max(1).optional(),
  teamworkCommRate: z.number().min(0).max(1).optional(),
  manualQuoteAmount: z.number().min(0).optional(),
  details: rfqDetailsSchema.optional(),
});

export const createContactSchema = z.object({
  name: z.string().trim().max(120).optional().nullable(),
  mobileNumber: z.string().trim().max(60).optional().nullable(),
  email: z.string().trim().max(160).optional().nullable(),
  companyName: z.string().trim().min(1, 'Company Name is required').max(200),
  location: z.string().trim().max(160).optional().nullable(),
  state: z.string().trim().max(80).optional().nullable(),
  mapLink: z.string().trim().max(500).optional().nullable(),
});

export function createDefaultRfqDetails(): RfqDetails {
  return {
    issues: [''],
    progressUpdates: [''],
    summaryRemarks: [''],
    summaryImages: [],
    terms: ['', '', '', '', ''],
    quoteItems: [
      { id: 'q_1', item: '', qty: 1, price: 0, day: 1 },
      { id: 'q_2', item: '', qty: 1, price: 0, day: 1 },
      { id: 'q_3', item: '', qty: 1, price: 0, day: 1 },
      { id: 'q_fixed_1', item: 'Accomodation & Manpower', qty: 1, price: 0, day: 1, fixed: true },
      { id: 'q_fixed_2', item: 'Mob Demob & Transportation', qty: 1, price: 0, day: 1, fixed: true },
    ],
    supplierCosts: [
      { id: 's_1', item: '', qty: 1, price: 0, day: 1, payment: '', date: '' },
      { id: 's_2', item: '', qty: 1, price: 0, day: 1, payment: '', date: '' },
    ],
    companyCosts: [
      { id: 'c_1', item: '', qty: 1, price: 0, day: 1, payment: '', date: '' },
      ...V5_DEFAULT_COMPANY_COST_FIXED_ITEMS.map((label, idx) => ({
        id: `c_fixed_${idx + 1}`,
        item: label,
        qty: 1,
        price: 0,
        day: 1,
        payment: '',
        date: '',
        fixed: true,
      })),
    ],
  };
}

export function parseRfqDetails(raw: unknown): RfqDetails {
  const parsed = rfqDetailsSchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  return createDefaultRfqDetails();
}

export interface RfqFinancials {
  quoteSubtotal: number;
  discountAmount: number;
  totalQuote: number;
  depositAmount: number;
  balanceAmount: number;
  supplierCostTotal: number;
  companyCostTotal: number;
  totalCost: number;
  grossMargin: number;
  introducerCommission: number;
  salesCommission: number;
  companyGrossProfit: number;
  teamworkCommission: number;
  teamworkPerMember: number;
  totalCommission: number;
  companyNetProfit: number;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Exact formula engine matching V5 RFQ (template) rows 42–149.
 */
export function calculateRfqFinancials(input: {
  quoteItems: RfqLineItem[];
  supplierCosts: RfqLineItem[];
  companyCosts: RfqLineItem[];
  discountRate: number;
  depositRate: number;
  introducerCommRate: number;
  salesCommRate: number;
  teamworkCommRate: number;
  manualQuoteAmount?: number;
}): RfqFinancials {
  const lineSum = (items: RfqLineItem[]) =>
    items.reduce(
      (acc, it) => acc + (Number(it.qty) || 0) * (Number(it.price) || 0) * (Number(it.day) || 0),
      0
    );

  const computedQuoteSubtotal = round2(lineSum(input.quoteItems));
  const quoteSubtotal =
    computedQuoteSubtotal > 0
      ? computedQuoteSubtotal
      : round2(Number(input.manualQuoteAmount) || 0);

  const discountRate = Math.max(0, Math.min(1, Number(input.discountRate) || 0));
  const depositRate = Math.max(0, Math.min(1, Number(input.depositRate) || 0));
  const introducerCommRate = Math.max(0, Math.min(1, Number(input.introducerCommRate) || 0));
  const salesCommRate = Math.max(0, Math.min(1, Number(input.salesCommRate) || 0));
  const teamworkCommRate = Math.max(0, Math.min(1, Number(input.teamworkCommRate) || 0));

  const discountAmount = round2(quoteSubtotal * discountRate);
  const totalQuote = round2(quoteSubtotal - discountAmount);
  const depositAmount = round2(totalQuote * depositRate);
  const balanceAmount = round2(totalQuote - depositAmount);

  const supplierCostTotal = round2(lineSum(input.supplierCosts));
  const companyCostTotal = round2(lineSum(input.companyCosts));
  const totalCost = round2(supplierCostTotal + companyCostTotal);

  const grossMargin = round2(totalQuote - totalCost);
  const introducerCommission = round2(grossMargin * introducerCommRate);
  const salesCommission = round2(grossMargin * salesCommRate);
  const companyGrossProfit = round2(grossMargin - introducerCommission - salesCommission);

  const teamworkCommission = round2(companyGrossProfit * teamworkCommRate);
  const teamworkPerMember = round2(teamworkCommission / V5_TEAMWORK_MEMBERS.length);
  const totalCommission = round2(introducerCommission + salesCommission + teamworkCommission);
  const companyNetProfit = round2(companyGrossProfit - teamworkCommission);

  return {
    quoteSubtotal,
    discountAmount,
    totalQuote,
    depositAmount,
    balanceAmount,
    supplierCostTotal,
    companyCostTotal,
    totalCost,
    grossMargin,
    introducerCommission,
    salesCommission,
    companyGrossProfit,
    teamworkCommission,
    teamworkPerMember,
    totalCommission,
    companyNetProfit,
  };
}

export function formatWhatsAppUrl(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^0-9]/g, '');
  if (digits.length < 8) return null;
  const normalized = digits.startsWith('60')
    ? digits
    : digits.startsWith('0')
      ? `6${digits}`
      : `60${digits}`;
  return `https://wa.me/${normalized}`;
}
