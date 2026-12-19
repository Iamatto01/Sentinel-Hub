import { z } from 'zod';
import type { ExpiryEvaluation } from './expiry';

export const MACHINE_CATEGORIES = ['PMT', 'PMA', 'PMD'] as const;
export type MachineCategoryValue = (typeof MACHINE_CATEGORIES)[number];

export const MACHINE_DOC_KINDS = [
  'CF',
  'INSPECTION_REPORT',
  'CALIBRATION_CERT',
  'SERVICE_REPORT',
  'DRAWING',
  'MANUAL',
  'OTHER',
] as const;
export type MachineDocKindValue = (typeof MACHINE_DOC_KINDS)[number];

export const DOC_KIND_LABELS: Record<MachineDocKindValue, string> = {
  CF: 'Certificate of Fitness (CF)',
  INSPECTION_REPORT: 'DOSH Inspection Report',
  CALIBRATION_CERT: 'Calibration Certificate',
  SERVICE_REPORT: 'Service / Maintenance Report',
  DRAWING: 'Technical Drawing / P&ID',
  MANUAL: 'Operation & Maintenance Manual',
  OTHER: 'Other Supporting Document',
};

export const CATEGORY_LABELS: Record<MachineCategoryValue, { title: string; regLabel: string }> = {
  PMT: { title: 'Pressure Vessels (PMT)', regLabel: 'PMT No.' },
  PMA: { title: 'Lifting Machinery (PMA)', regLabel: 'PMA No.' },
  PMD: { title: 'Steam Boilers (PMD)', regLabel: 'PMD No.' },
};

export const MACHINE_TYPE_PRESETS: Record<MachineCategoryValue, string[]> = {
  PMT: [
    'Air Receiver',
    'Sterilizer / Autoclave',
    'Steam Boiler (<50 HP)',
    'Hot Water Boiler',
    'Pressure Tank (N₂ / O₂ / CO₂ / Argon)',
    'Hydropneumatic Tank',
    'Expansion Tank (HVAC)',
    'LPG Storage Vessel',
    'Ammonia / Refrigeration Receiver',
    'Heat Exchanger / Evaporator / Condenser',
  ],
  PMA: [
    'Overhead / Gantry Crane',
    'Passenger Lift',
    'Goods Lift / Hoist',
    'Mobile Crane',
    'Tower Crane',
    'Crawler Crane',
    'Jib Crane / Monorail Hoist',
    'Scissor Lift / Boom Lift / AWP',
    'Escalator / Travellator',
    'Forklift (Man Basket)',
  ],
  PMD: [
    'Steam Boiler (≥50 HP)',
    'Unfired Pressure Boiler',
    'Thermal Oil Heater',
    'Waste Heat Boiler',
    'Package Boiler',
  ],
};

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined));

const optionalDateInput = z
  .string()
  .trim()
  .optional()
  .transform((v) => {
    if (!v) return undefined;
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return 'INVALID_DATE' as const;
    return d;
  })
  .refine((v) => v !== 'INVALID_DATE', { message: 'Invalid date value' })
  .transform((v) => (v instanceof Date ? v : undefined));

export const createMachineSchema = z.object({
  orgId: optionalTrimmedString(64),
  siteId: optionalTrimmedString(64),
  newSiteName: optionalTrimmedString(120),
  category: z.enum(MACHINE_CATEGORIES, { message: 'Select PMT, PMA, or PMD' }),
  machineType: z.string().trim().min(2, 'Machine type is required').max(120),
  name: z.string().trim().min(2, 'Machinery name is required').max(180),
  registrationNo: z.string().trim().min(2, 'Registration number is required').max(80),
  serialNo: z.string().trim().min(1, 'Serial number is required').max(80),
  maker: optionalTrimmedString(120),
  model: optionalTrimmedString(120),
  manufactureYear: z
    .union([z.number(), z.string()])
    .optional()
    .transform((v) => {
      if (v === undefined || v === '') return undefined;
      const n = typeof v === 'number' ? v : Number.parseInt(v.trim(), 10);
      return Number.isFinite(n) ? n : Number.NaN;
    })
    .refine((v) => v === undefined || (Number.isInteger(v) && v >= 1900 && v <= 2100), {
      message: 'Manufacture year must be between 1900 and 2100',
    }),
  capacityOrPressure: optionalTrimmedString(120),
  inUse: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((v) => {
      if (v === undefined) return true;
      if (typeof v === 'boolean') return v;
      return v.toLowerCase() !== 'false' && v !== '0';
    }),
  cfExpiryDate: optionalDateInput,
  notes: optionalTrimmedString(1000),
});

export const updateMachineSchema = z.object({
  siteId: z
    .string()
    .trim()
    .max(64)
    .nullable()
    .optional()
    .transform((v) => (v === '' ? null : v)),
  newSiteName: optionalTrimmedString(120),
  category: z.enum(MACHINE_CATEGORIES).optional(),
  machineType: z.string().trim().min(2).max(120).optional(),
  name: z.string().trim().min(2).max(180).optional(),
  registrationNo: z.string().trim().min(2).max(80).optional(),
  serialNo: z.string().trim().min(1).max(80).optional(),
  maker: z
    .string()
    .trim()
    .max(120)
    .nullable()
    .optional()
    .transform((v) => (v === '' ? null : v)),
  model: z
    .string()
    .trim()
    .max(120)
    .nullable()
    .optional()
    .transform((v) => (v === '' ? null : v)),
  manufactureYear: z
    .union([z.number(), z.string(), z.null()])
    .optional()
    .transform((v) => {
      if (v === undefined) return undefined;
      if (v === null || v === '') return null;
      const n = typeof v === 'number' ? v : Number.parseInt(v.trim(), 10);
      return Number.isFinite(n) ? n : Number.NaN;
    })
    .refine(
      (v) => v === undefined || v === null || (Number.isInteger(v) && v >= 1900 && v <= 2100),
      { message: 'Manufacture year must be between 1900 and 2100' }
    ),
  capacityOrPressure: z
    .string()
    .trim()
    .max(120)
    .nullable()
    .optional()
    .transform((v) => (v === '' ? null : v)),
  inUse: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((v) => {
      if (v === undefined) return undefined;
      if (typeof v === 'boolean') return v;
      return v.toLowerCase() !== 'false' && v !== '0';
    }),
  cfExpiryDate: z
    .union([z.string(), z.null()])
    .optional()
    .transform((v) => {
      if (v === undefined) return undefined;
      if (v === null || v.trim() === '') return null;
      const d = new Date(v.trim());
      if (Number.isNaN(d.getTime())) return 'INVALID_DATE' as const;
      return d;
    })
    .refine((v) => v !== 'INVALID_DATE', { message: 'Invalid expiry date' }),
  notes: z
    .string()
    .trim()
    .max(1000)
    .nullable()
    .optional()
    .transform((v) => (v === '' ? null : v)),
});

export const uploadDocumentSchema = z.object({
  kind: z.enum(MACHINE_DOC_KINDS, { message: 'Select a valid document category' }),
  title: z.string().trim().min(2, 'Document title is required').max(180),
  issuedDate: optionalDateInput,
  expiryDate: optionalDateInput,
});

/**
 * RFC-4180 CSV cell serializer with spreadsheet formula-injection neutralization.
 */
export function sanitizeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '""';
  let s = value instanceof Date ? value.toISOString().slice(0, 10) : String(value);
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  return `"${s.replace(/"/g, '""')}"`;
}

export interface SerializedDocument {
  id: string;
  kind: MachineDocKindValue;
  kindLabel: string;
  title: string;
  issuedDate: string | null;
  expiryDate: string | null;
  fileId: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  downloadUrl: string;
}

export interface SerializedMachine {
  id: string;
  orgId: string;
  organisationName: string;
  siteId: string | null;
  siteName: string | null;
  category: MachineCategoryValue;
  machineType: string;
  name: string;
  registrationNo: string;
  serialNo: string;
  maker: string | null;
  model: string | null;
  manufactureYear: number | null;
  capacityOrPressure: string | null;
  inUse: boolean;
  cfExpiryDate: string | null;
  expiry: ExpiryEvaluation;
  photoFileId: string | null;
  photoUrl: string | null;
  notes: string | null;
  documents: SerializedDocument[];
  updatedAt: string;
}

