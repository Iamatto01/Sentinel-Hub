import crypto from 'node:crypto';
import type { Prisma, StaffRole } from '@prisma/client';
import {
  CALIBRATION_INSTRUMENT_LABELS,
  computeCalibrationResult,
  DEFAULT_REPORT_TEMPLATE_CODE,
  DEFAULT_REPORT_TEMPLATE_NAME,
  DEFAULT_REPORT_TEMPLATE_SCHEMA,
  DEFAULT_REPORT_TEMPLATE_VERSION,
  JOB_STATUS_LABELS,
  JOB_TYPE_LABELS,
  pressureGaugeReadingsSchema,
  REPORT_STATUS_LABELS,
  reportAnswersSchema,
  safetyValveReadingsSchema,
  signaturePayloadSchema,
  type CalibrationEvaluation,
  type CalibrationInstrumentValue,
  type CalibrationResultValue,
  type DefaultReportTemplateSchema,
  type JobStatusValue,
  type JobTypeValue,
  type ReportStatusValue,
  type SerializedCalibrationCert,
  type SerializedJob,
  type SerializedReportPhoto,
  type SerializedReportTemplate,
  type SerializedServiceReport,
} from './field-service-validation';
import { signFileToken } from './storage';

export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateSequenceCode(prefix: string): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${prefix}-${datePart}-${rand}`;
}

export function isAdminStaff(role: StaffRole): boolean {
  return role === 'SUPER_ADMIN' || role === 'TMSB_ADMIN';
}

export const JOB_INCLUDE = {
  organisation: { select: { id: true, name: true } },
  technician: { select: { id: true, fullName: true } },
  machines: {
    select: { id: true, name: true, registrationNo: true, category: true },
    orderBy: { registrationNo: 'asc' as const },
  },
  _count: {
    select: { serviceReports: true, calibrationCerts: true },
  },
} satisfies Prisma.JobInclude;

export const REPORT_INCLUDE = {
  organisation: { select: { id: true, name: true, address: true, ssmNo: true } },
  job: { select: { id: true, jobNo: true, status: true } },
  machine: {
    select: {
      id: true,
      name: true,
      registrationNo: true,
      serialNo: true,
      category: true,
      machineType: true,
      maker: true,
      model: true,
      capacityOrPressure: true,
      site: { select: { name: true } },
    },
  },
  template: { select: { id: true, code: true, version: true, name: true, schemaJson: true } },
  technician: { select: { id: true, fullName: true } },
  approvedBy: { select: { id: true, fullName: true } },
} satisfies Prisma.ServiceReportInclude;

export const CALIBRATION_INCLUDE = {
  organisation: { select: { id: true, name: true, address: true, ssmNo: true } },
  job: { select: { id: true, jobNo: true } },
  machine: {
    select: { id: true, name: true, registrationNo: true, serialNo: true, category: true },
  },
  calibratedBy: { select: { id: true, fullName: true } },
} satisfies Prisma.CalibrationCertInclude;

export async function ensureDefaultReportTemplate(tx: Prisma.TransactionClient) {
  const existing = await tx.reportTemplate.findFirst({
    where: { isActive: true },
    orderBy: [{ version: 'desc' }, { createdAt: 'asc' }],
  });
  if (existing) {
    return existing;
  }

  return tx.reportTemplate.upsert({
    where: {
      code_version: {
        code: DEFAULT_REPORT_TEMPLATE_CODE,
        version: DEFAULT_REPORT_TEMPLATE_VERSION,
      },
    },
    update: { isActive: true },
    create: {
      code: DEFAULT_REPORT_TEMPLATE_CODE,
      version: DEFAULT_REPORT_TEMPLATE_VERSION,
      name: DEFAULT_REPORT_TEMPLATE_NAME,
      schemaJson: DEFAULT_REPORT_TEMPLATE_SCHEMA as unknown as Prisma.InputJsonValue,
      isActive: true,
    },
  });
}

export function serializeReportTemplate(tpl: {
  id: string;
  code: string;
  version: number;
  name: string;
  schemaJson: unknown;
}): SerializedReportTemplate {
  const raw = tpl.schemaJson as Partial<DefaultReportTemplateSchema> | null;
  const schemaJson: DefaultReportTemplateSchema = {
    checklist: Array.isArray(raw?.checklist)
      ? raw.checklist
      : DEFAULT_REPORT_TEMPLATE_SCHEMA.checklist,
    readings: Array.isArray(raw?.readings)
      ? raw.readings
      : DEFAULT_REPORT_TEMPLATE_SCHEMA.readings,
  };
  return {
    id: tpl.id,
    code: tpl.code,
    version: tpl.version,
    name: tpl.name,
    schemaJson,
  };
}

export function serializeJob(row: {
  id: string;
  orgId: string;
  jobNo: string;
  type: JobTypeValue;
  status: JobStatusValue;
  scheduledAt: Date;
  technicianId: string | null;
  notes: string | null;
  updatedAt: Date;
  organisation?: { id: string; name: string } | null;
  technician?: { id: string; fullName: string } | null;
  machines: Array<{ id: string; name: string; registrationNo: string; category: string }>;
  _count?: { serviceReports: number; calibrationCerts: number };
}): SerializedJob {
  return {
    id: row.id,
    orgId: row.orgId,
    organisationName: row.organisation?.name ?? '',
    jobNo: row.jobNo,
    type: row.type,
    typeLabel: JOB_TYPE_LABELS[row.type],
    status: row.status,
    statusLabel: JOB_STATUS_LABELS[row.status],
    scheduledAt: row.scheduledAt.toISOString(),
    technicianId: row.technicianId,
    technicianName: row.technician?.fullName ?? null,
    notes: row.notes,
    machines: row.machines,
    reportCount: row._count?.serviceReports ?? 0,
    calibrationCount: row._count?.calibrationCerts ?? 0,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function loadFileLookupForReports(
  tx: Prisma.TransactionClient,
  reports: Array<{ orgId: string; answersJson: unknown }>
): Promise<Map<string, { id: string; orgId: string; originalName: string; mimeType: string; sizeBytes: number }>> {
  const fileIds = new Set<string>();
  for (const r of reports) {
    const parsed = reportAnswersSchema.safeParse(r.answersJson);
    if (parsed.success) {
      for (const fid of parsed.data.photoFileIds) {
        fileIds.add(fid);
      }
    }
  }
  const map = new Map<
    string,
    { id: string; orgId: string; originalName: string; mimeType: string; sizeBytes: number }
  >();
  if (fileIds.size === 0) return map;

  const rows = await tx.fileObject.findMany({
    where: { id: { in: Array.from(fileIds) } },
    select: { id: true, orgId: true, originalName: true, mimeType: true, sizeBytes: true },
  });
  for (const row of rows) {
    map.set(row.id, row);
  }
  return map;
}

export function serializeServiceReport(
  row: {
    id: string;
    orgId: string;
    jobId: string | null;
    machineId: string;
    templateId: string;
    reportNo: string;
    status: ReportStatusValue;
    answersJson: unknown;
    findings: string | null;
    techSignJson: unknown;
    clientSignJson: unknown;
    technicianId: string | null;
    approvedById: string | null;
    approvedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    organisation?: { id: string; name: string } | null;
    job?: { id: string; jobNo: string } | null;
    machine?: { id: string; name: string; registrationNo: string; category: string } | null;
    template?: { id: string; name: string } | null;
    technician?: { id: string; fullName: string } | null;
    approvedBy?: { id: string; fullName: string } | null;
  },
  fileLookup: Map<
    string,
    { id: string; orgId: string; originalName: string; mimeType: string; sizeBytes: number }
  >
): SerializedServiceReport {
  const parsedAnswers = reportAnswersSchema.safeParse(row.answersJson);
  const answersJson = parsedAnswers.success
    ? parsedAnswers.data
    : { checklist: [], readings: {}, photoFileIds: [] };

  const photos: SerializedReportPhoto[] = [];
  for (const fid of answersJson.photoFileIds) {
    const f = fileLookup.get(fid);
    if (f && f.orgId === row.orgId) {
      const token = signFileToken({ fileId: f.id, orgId: row.orgId });
      photos.push({
        fileId: f.id,
        originalName: f.originalName,
        mimeType: f.mimeType,
        sizeBytes: f.sizeBytes,
        downloadUrl: `/api/files/${f.id}?token=${encodeURIComponent(token)}`,
      });
    }
  }

  const techSign = signaturePayloadSchema.safeParse(row.techSignJson);
  const clientSign = signaturePayloadSchema.safeParse(row.clientSignJson);

  return {
    id: row.id,
    orgId: row.orgId,
    organisationName: row.organisation?.name ?? '',
    jobId: row.jobId,
    jobNo: row.job?.jobNo ?? null,
    machineId: row.machineId,
    machineName: row.machine?.name ?? '',
    machineRegNo: row.machine?.registrationNo ?? '',
    machineCategory: row.machine?.category ?? '',
    templateId: row.templateId,
    templateName: row.template?.name ?? '',
    reportNo: row.reportNo,
    status: row.status,
    statusLabel: REPORT_STATUS_LABELS[row.status],
    answersJson,
    photos,
    findings: row.findings,
    techSignJson: techSign.success ? techSign.data : null,
    clientSignJson: clientSign.success ? clientSign.data : null,
    technicianId: row.technicianId,
    technicianName: row.technician?.fullName ?? null,
    approvedById: row.approvedById,
    approvedByName: row.approvedBy?.fullName ?? null,
    approvedAt: row.approvedAt ? row.approvedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function serializeCalibrationCert(row: {
  id: string;
  orgId: string;
  jobId: string | null;
  machineId: string | null;
  certNo: string;
  instrumentType: CalibrationInstrumentValue;
  tagNo: string | null;
  setPressure: number | null;
  readingsJson: unknown;
  referenceStandard: string;
  result: CalibrationResultValue;
  calibratedAt: Date;
  nextDueDate: Date | null;
  calibratedById: string | null;
  updatedAt: Date;
  organisation?: { id: string; name: string } | null;
  job?: { id: string; jobNo: string } | null;
  machine?: { id: string; name: string; registrationNo: string } | null;
  calibratedBy?: { id: string; fullName: string } | null;
}): SerializedCalibrationCert {
  const rawReadings =
    row.readingsJson && typeof row.readingsJson === 'object' && !Array.isArray(row.readingsJson)
      ? (row.readingsJson as Record<string, unknown>)
      : {};

  let evaluation: CalibrationEvaluation | null = null;
  try {
    if (row.instrumentType === 'SAFETY_VALVE' && typeof row.setPressure === 'number' && row.setPressure > 0) {
      const parsed = safetyValveReadingsSchema.safeParse(rawReadings);
      if (parsed.success) {
        evaluation = computeCalibrationResult({
          instrumentType: 'SAFETY_VALVE',
          setPressure: row.setPressure,
          readings: parsed.data,
        });
      }
    } else if (row.instrumentType === 'PRESSURE_GAUGE') {
      const parsed = pressureGaugeReadingsSchema.safeParse(rawReadings);
      if (parsed.success) {
        evaluation = computeCalibrationResult({
          instrumentType: 'PRESSURE_GAUGE',
          setPressure: row.setPressure,
          readings: parsed.data,
        });
      }
    }
  } catch {
    evaluation = null;
  }

  return {
    id: row.id,
    orgId: row.orgId,
    organisationName: row.organisation?.name ?? '',
    jobId: row.jobId,
    jobNo: row.job?.jobNo ?? null,
    machineId: row.machineId,
    machineName: row.machine?.name ?? null,
    machineRegNo: row.machine?.registrationNo ?? null,
    certNo: row.certNo,
    instrumentType: row.instrumentType,
    instrumentLabel: CALIBRATION_INSTRUMENT_LABELS[row.instrumentType],
    tagNo: row.tagNo,
    setPressure: row.setPressure,
    readingsJson: rawReadings,
    referenceStandard: row.referenceStandard,
    result: row.result,
    calibratedAt: row.calibratedAt.toISOString(),
    nextDueDate: row.nextDueDate ? row.nextDueDate.toISOString().slice(0, 10) : null,
    calibratedById: row.calibratedById,
    calibratedByName: row.calibratedBy?.fullName ?? null,
    evaluation,
    updatedAt: row.updatedAt.toISOString(),
  };
}
