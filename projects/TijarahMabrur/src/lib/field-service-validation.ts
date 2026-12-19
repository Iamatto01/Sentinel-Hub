import { z } from 'zod';

export const JOB_TYPES = [
  'ANNUAL_SERVICE',
  'CALIBRATION',
  'DOSH_INSPECTION',
  'MAINTENANCE',
] as const;
export type JobTypeValue = (typeof JOB_TYPES)[number];

export const JOB_TYPE_LABELS: Record<JobTypeValue, string> = {
  ANNUAL_SERVICE: 'Annual Service',
  CALIBRATION: 'Calibration',
  DOSH_INSPECTION: 'DOSH Inspection',
  MAINTENANCE: 'Corrective / Preventive Maintenance',
};

export const JOB_STATUSES = [
  'SCHEDULED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
] as const;
export type JobStatusValue = (typeof JOB_STATUSES)[number];

export const JOB_STATUS_LABELS: Record<JobStatusValue, string> = {
  SCHEDULED: 'Scheduled',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export const REPORT_STATUSES = ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'] as const;
export type ReportStatusValue = (typeof REPORT_STATUSES)[number];

export const REPORT_STATUS_LABELS: Record<ReportStatusValue, string> = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
};

export const CALIBRATION_INSTRUMENTS = ['SAFETY_VALVE', 'PRESSURE_GAUGE'] as const;
export type CalibrationInstrumentValue = (typeof CALIBRATION_INSTRUMENTS)[number];

export const CALIBRATION_INSTRUMENT_LABELS: Record<CalibrationInstrumentValue, string> = {
  SAFETY_VALVE: 'Safety Valve (PSV / PRV)',
  PRESSURE_GAUGE: 'Pressure Gauge',
};

export const CALIBRATION_RESULTS = ['PASS', 'FAIL'] as const;
export type CalibrationResultValue = (typeof CALIBRATION_RESULTS)[number];

export const DEFAULT_REPORT_TEMPLATE_CODE = 'TMSB-FSR-V1';
export const DEFAULT_REPORT_TEMPLATE_VERSION = 1;
export const DEFAULT_REPORT_TEMPLATE_NAME = 'TMSB Field Service & Compliance Inspection';

export interface TemplateChecklistField {
  key: string;
  label: string;
  section: string;
}

export interface TemplateReadingField {
  key: string;
  label: string;
  unit: string;
  placeholder?: string;
}

export interface DefaultReportTemplateSchema {
  checklist: TemplateChecklistField[];
  readings: TemplateReadingField[];
}

export const DEFAULT_REPORT_TEMPLATE_SCHEMA: DefaultReportTemplateSchema = {
  checklist: [
    {
      key: 'nameplate_verified',
      label: 'DOSH Registration / PMT-PMA-PMD Nameplate & Serial No. Verified',
      section: 'Documentation & Identification',
    },
    {
      key: 'external_condition',
      label: 'External Casing, Welds, Supports & Corrosion Inspection',
      section: 'Mechanical Integrity',
    },
    {
      key: 'safety_devices',
      label: 'Safety Valve, Interlocks, Limit Switches & Emergency Stop',
      section: 'Safety Controls',
    },
    {
      key: 'gauges_indicators',
      label: 'Pressure / Temperature Gauges & Sight Glass Readable & Intact',
      section: 'Instrumentation',
    },
    {
      key: 'leaks_vibration',
      label: 'No Abnormal Leakage, Noise, or Vibration During Operation',
      section: 'Operational Check',
    },
    {
      key: 'guarding_housekeeping',
      label: 'Machine Guarding, Warning Signage & Area Housekeeping',
      section: 'Workplace Safety',
    },
    {
      key: 'functional_test',
      label: 'Functional Run Test & Cut-In / Cut-Out Verification',
      section: 'Operational Check',
    },
  ],
  readings: [
    { key: 'operatingPressureBar', label: 'Operating Pressure', unit: 'bar', placeholder: 'e.g. 8.5' },
    { key: 'cutOutPressureBar', label: 'Cut-Out / Relief Pressure', unit: 'bar', placeholder: 'e.g. 10.0' },
    { key: 'ambientTempC', label: 'Ambient / Process Temperature', unit: '°C', placeholder: 'e.g. 32' },
    { key: 'runningHours', label: 'Running Hour Meter', unit: 'hrs', placeholder: 'e.g. 4250' },
  ],
};

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined));

const nullableTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((v) => {
      if (v === undefined) return undefined;
      if (v === null || v === '') return null;
      return v;
    });

const requiredDateInput = z
  .union([z.string(), z.date()])
  .transform((v) => {
    if (v instanceof Date) return Number.isNaN(v.getTime()) ? ('INVALID_DATE' as const) : v;
    const trimmed = v.trim();
    if (!trimmed) return 'INVALID_DATE' as const;
    const d = new Date(trimmed);
    return Number.isNaN(d.getTime()) ? ('INVALID_DATE' as const) : d;
  })
  .refine((v) => v !== 'INVALID_DATE', { message: 'Valid date/time is required' })
  .transform((v) => v as Date);

const optionalDateInput = z
  .union([z.string(), z.date(), z.null()])
  .optional()
  .transform((v) => {
    if (v === undefined) return undefined;
    if (v === null) return null;
    if (v instanceof Date) return Number.isNaN(v.getTime()) ? ('INVALID_DATE' as const) : v;
    const trimmed = v.trim();
    if (!trimmed) return null;
    const d = new Date(trimmed);
    return Number.isNaN(d.getTime()) ? ('INVALID_DATE' as const) : d;
  })
  .refine((v) => v !== 'INVALID_DATE', { message: 'Invalid date value' })
  .transform((v) => v as Date | null | undefined);

export const createJobSchema = z.object({
  jobNo: optionalTrimmedString(60),
  orgId: z.string().trim().min(1, 'Select a client organisation').max(64),
  machineIds: z
    .array(z.string().trim().min(1).max(64))
    .min(1, 'Select at least one machine for the job')
    .max(50),
  type: z.enum(JOB_TYPES, { message: 'Select a valid job type' }),
  scheduledAt: requiredDateInput,
  technicianId: optionalTrimmedString(64),
  notes: optionalTrimmedString(1000),
});

export const updateJobSchema = z.object({
  status: z.enum(JOB_STATUSES, { message: 'Invalid job status' }).optional(),
  scheduledAt: optionalDateInput.refine((v) => v !== null, {
    message: 'Scheduled date cannot be empty',
  }),
  technicianId: nullableTrimmedString(64),
  notes: nullableTrimmedString(1000),
  machineIds: z.array(z.string().trim().min(1).max(64)).min(1).max(50).optional(),
});

const SAFE_IMAGE_DATA_URL_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

export const signaturePointSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
});

export const signaturePayloadSchema = z
  .object({
    dataUrl: z
      .string()
      .max(500_000, 'Signature image is too large')
      .regex(SAFE_IMAGE_DATA_URL_RE, 'Signature must be a PNG, JPEG, or WebP data URL')
      .optional(),
    strokes: z.array(z.array(signaturePointSchema).max(2000)).max(200).optional(),
    signerName: optionalTrimmedString(120),
    signedAt: optionalTrimmedString(40),
  })
  .refine((val) => Boolean(val.dataUrl) || (val.strokes && val.strokes.length > 0), {
    message: 'Signature must contain image data or stroke points',
  });

export type SignaturePayload = z.infer<typeof signaturePayloadSchema>;

export const reportChecklistItemSchema = z.object({
  key: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(240),
  status: z.enum(['PASS', 'FAIL', 'NA']),
  remarks: z.string().trim().max(400).optional().default(''),
});

export const reportAnswersSchema = z.object({
  checklist: z.array(reportChecklistItemSchema).max(60).default([]),
  readings: z
    .record(
      z.string().trim().min(1).max(80),
      z.union([z.string().max(120), z.number().finite(), z.boolean(), z.null()])
    )
    .optional()
    .default({}),
  photoFileIds: z.array(z.string().trim().min(1).max(64)).max(20).optional().default([]),
  inspectionDate: optionalTrimmedString(40),
  serviceSummary: optionalTrimmedString(2000),
  recommendations: optionalTrimmedString(2000),
});

export type ReportAnswersPayload = z.infer<typeof reportAnswersSchema>;

export const createReportSchema = z.object({
  orgId: optionalTrimmedString(64),
  machineId: z.string().trim().min(1, 'Machine is required').max(64),
  jobId: optionalTrimmedString(64),
  templateId: optionalTrimmedString(64),
  reportNo: optionalTrimmedString(60),
  status: z.enum(['DRAFT', 'SUBMITTED']).optional().default('DRAFT'),
  answersJson: reportAnswersSchema.optional(),
  findings: optionalTrimmedString(4000),
  techSignJson: signaturePayloadSchema.nullable().optional(),
  clientSignJson: signaturePayloadSchema.nullable().optional(),
});

export const updateReportSchema = z.object({
  jobId: nullableTrimmedString(64),
  status: z.enum(['DRAFT', 'SUBMITTED']).optional(),
  answersJson: reportAnswersSchema.optional(),
  findings: nullableTrimmedString(4000),
  techSignJson: signaturePayloadSchema.nullable().optional(),
  clientSignJson: signaturePayloadSchema.nullable().optional(),
});

export const approveReportSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED'], {
    message: 'Decision must be APPROVED or REJECTED',
  }),
  comment: optionalTrimmedString(1000),
});

// Calibration schemas & deterministic pass/fail computation
export const safetyValvePopTestSchema = z.object({
  trial: z.number().int().min(1).max(20).optional(),
  popPressure: z.number().finite().positive('Pop pressure must be > 0'),
  reseatPressure: z.number().finite().nonnegative().nullable().optional(),
});

export const safetyValveReadingsSchema = z.object({
  unit: z.string().trim().min(1).max(20).default('bar'),
  tolerancePct: z.number().finite().positive().max(25).default(3),
  popTests: z.array(safetyValvePopTestSchema).min(1, 'Add at least one pop pressure reading').max(10),
  notes: optionalTrimmedString(1000),
});

export const pressureGaugeTestPointSchema = z.object({
  targetLabel: optionalTrimmedString(40),
  reference: z.number().finite().nonnegative('Reference pressure must be >= 0'),
  uutUp: z.number().finite().nonnegative('Upscale reading must be >= 0'),
  uutDown: z.number().finite().nonnegative('Downscale reading must be >= 0').nullable().optional(),
});

export const pressureGaugeReadingsSchema = z.object({
  unit: z.string().trim().min(1).max(20).default('bar'),
  fullScale: z.number().finite().positive('Full scale range must be > 0'),
  tolerancePctFs: z.number().finite().positive().max(25).default(1.5),
  testPoints: z
    .array(pressureGaugeTestPointSchema)
    .min(1, 'Add at least one gauge test point')
    .max(20),
  notes: optionalTrimmedString(1000),
});

export type SafetyValveReadingsInput = z.infer<typeof safetyValveReadingsSchema>;
export type PressureGaugeReadingsInput = z.infer<typeof pressureGaugeReadingsSchema>;

export interface CalibrationPointEvaluation {
  index: number;
  label: string;
  targetOrRef: number;
  measured: number;
  measuredDown?: number | null;
  deviationPct: number;
  passed: boolean;
}

export interface CalibrationEvaluation {
  instrumentType: CalibrationInstrumentValue;
  result: CalibrationResultValue;
  tolerancePct: number;
  maxDeviationPct: number;
  unit: string;
  points: CalibrationPointEvaluation[];
  summary: string;
}

function roundPct(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/**
 * Compute deterministic PASS / FAIL calibration result.
 * - SAFETY_VALVE: checks each pop pressure variance vs `setPressure` within ±tolerancePct (default ±3%).
 * - PRESSURE_GAUGE: checks each test point upscale/downscale error vs `fullScale` within ±tolerancePctFs (default ±1.5% FS).
 */
export function computeCalibrationResult(
  input:
    | {
        instrumentType: 'SAFETY_VALVE';
        setPressure: number;
        readings: SafetyValveReadingsInput;
      }
    | {
        instrumentType: 'PRESSURE_GAUGE';
        setPressure?: number | null;
        readings: PressureGaugeReadingsInput;
      }
): CalibrationEvaluation {
  if (input.instrumentType === 'SAFETY_VALVE') {
    const setP = input.setPressure;
    if (!Number.isFinite(setP) || setP <= 0) {
      throw new Error('Set pressure must be greater than 0 for Safety Valve calibration');
    }
    const tol = input.readings.tolerancePct ?? 3;
    const points: CalibrationPointEvaluation[] = input.readings.popTests.map((t, idx) => {
      const variancePct = roundPct(((t.popPressure - setP) / setP) * 100);
      const absVar = Math.abs(variancePct);
      const passed = absVar <= tol + 1e-6;
      return {
        index: idx + 1,
        label: `Pop Test #${t.trial ?? idx + 1}`,
        targetOrRef: setP,
        measured: t.popPressure,
        measuredDown: t.reseatPressure ?? null,
        deviationPct: variancePct,
        passed,
      };
    });

    const maxDeviationPct = roundPct(
      points.reduce((max, p) => Math.max(max, Math.abs(p.deviationPct)), 0)
    );
    const allPassed = points.every((p) => p.passed);
    const result: CalibrationResultValue = allPassed ? 'PASS' : 'FAIL';

    return {
      instrumentType: 'SAFETY_VALVE',
      result,
      tolerancePct: tol,
      maxDeviationPct,
      unit: input.readings.unit || 'bar',
      points,
      summary: `${result}: max pop variance ${maxDeviationPct}% (limit ±${tol}%)`,
    };
  }

  const fs = input.readings.fullScale;
  if (!Number.isFinite(fs) || fs <= 0) {
    throw new Error('Full scale range must be greater than 0 for Pressure Gauge calibration');
  }
  const tolFs = input.readings.tolerancePctFs ?? 1.5;

  const points: CalibrationPointEvaluation[] = input.readings.testPoints.map((pt, idx) => {
    const upErr = ((pt.uutUp - pt.reference) / fs) * 100;
    const downErr =
      pt.uutDown !== null && pt.uutDown !== undefined
        ? ((pt.uutDown - pt.reference) / fs) * 100
        : 0;
    const worstErr = Math.abs(downErr) > Math.abs(upErr) ? downErr : upErr;
    const roundedWorst = roundPct(worstErr);
    const passed = Math.abs(roundedWorst) <= tolFs + 1e-6;

    return {
      index: idx + 1,
      label: pt.targetLabel || `${pt.reference} ${input.readings.unit || 'bar'}`,
      targetOrRef: pt.reference,
      measured: pt.uutUp,
      measuredDown: pt.uutDown ?? null,
      deviationPct: roundedWorst,
      passed,
    };
  });

  const maxDeviationPct = roundPct(
    points.reduce((max, p) => Math.max(max, Math.abs(p.deviationPct)), 0)
  );
  const allPassed = points.every((p) => p.passed);
  const result: CalibrationResultValue = allPassed ? 'PASS' : 'FAIL';

  return {
    instrumentType: 'PRESSURE_GAUGE',
    result,
    tolerancePct: tolFs,
    maxDeviationPct,
    unit: input.readings.unit || 'bar',
    points,
    summary: `${result}: max error ${maxDeviationPct}% FS (limit ±${tolFs}% FS)`,
  };
}

export const createCalibrationSchema = z.discriminatedUnion('instrumentType', [
  z.object({
    orgId: optionalTrimmedString(64),
    jobId: optionalTrimmedString(64),
    machineId: optionalTrimmedString(64),
    certNo: optionalTrimmedString(60),
    instrumentType: z.literal('SAFETY_VALVE'),
    tagNo: optionalTrimmedString(80),
    setPressure: z.number().finite().positive('Set pressure must be > 0 for Safety Valve'),
    referenceStandard: z.string().trim().min(2, 'Reference standard is required').max(200),
    calibratedAt: optionalDateInput,
    nextDueDate: optionalDateInput,
    readings: safetyValveReadingsSchema,
  }),
  z.object({
    orgId: optionalTrimmedString(64),
    jobId: optionalTrimmedString(64),
    machineId: optionalTrimmedString(64),
    certNo: optionalTrimmedString(60),
    instrumentType: z.literal('PRESSURE_GAUGE'),
    tagNo: optionalTrimmedString(80),
    setPressure: z.number().finite().positive().nullable().optional(),
    referenceStandard: z.string().trim().min(2, 'Reference standard is required').max(200),
    calibratedAt: optionalDateInput,
    nextDueDate: optionalDateInput,
    readings: pressureGaugeReadingsSchema,
  }),
]);

export const updateCalibrationSchema = z.object({
  jobId: nullableTrimmedString(64),
  machineId: nullableTrimmedString(64),
  tagNo: nullableTrimmedString(80),
  setPressure: z.number().finite().positive().nullable().optional(),
  referenceStandard: z.string().trim().min(2).max(200).optional(),
  calibratedAt: optionalDateInput,
  nextDueDate: optionalDateInput,
  readings: z.union([safetyValveReadingsSchema, pressureGaugeReadingsSchema]).optional(),
});

// Shared serialized types for Portal UI
export interface SerializedJob {
  id: string;
  orgId: string;
  organisationName: string;
  jobNo: string;
  type: JobTypeValue;
  typeLabel: string;
  status: JobStatusValue;
  statusLabel: string;
  scheduledAt: string;
  technicianId: string | null;
  technicianName: string | null;
  notes: string | null;
  machines: Array<{
    id: string;
    name: string;
    registrationNo: string;
    category: string;
  }>;
  reportCount: number;
  calibrationCount: number;
  updatedAt: string;
}

export interface SerializedReportTemplate {
  id: string;
  code: string;
  version: number;
  name: string;
  schemaJson: DefaultReportTemplateSchema;
}

export interface SerializedReportPhoto {
  fileId: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  downloadUrl: string;
}

export interface SerializedServiceReport {
  id: string;
  orgId: string;
  organisationName: string;
  jobId: string | null;
  jobNo: string | null;
  machineId: string;
  machineName: string;
  machineRegNo: string;
  machineCategory: string;
  templateId: string;
  templateName: string;
  reportNo: string;
  status: ReportStatusValue;
  statusLabel: string;
  answersJson: ReportAnswersPayload;
  photos: SerializedReportPhoto[];
  findings: string | null;
  techSignJson: SignaturePayload | null;
  clientSignJson: SignaturePayload | null;
  technicianId: string | null;
  technicianName: string | null;
  approvedById: string | null;
  approvedByName: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SerializedCalibrationCert {
  id: string;
  orgId: string;
  organisationName: string;
  jobId: string | null;
  jobNo: string | null;
  machineId: string | null;
  machineName: string | null;
  machineRegNo: string | null;
  certNo: string;
  instrumentType: CalibrationInstrumentValue;
  instrumentLabel: string;
  tagNo: string | null;
  setPressure: number | null;
  readingsJson: Record<string, unknown>;
  referenceStandard: string;
  result: CalibrationResultValue;
  calibratedAt: string;
  nextDueDate: string | null;
  calibratedById: string | null;
  calibratedByName: string | null;
  evaluation: CalibrationEvaluation | null;
  updatedAt: string;
}
