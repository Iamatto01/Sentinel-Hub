import { z } from 'zod';
import {
  CONTROL_STATUSES,
  HAZARD_CATEGORIES,
  POP_LEVELS,
  type ControlStatusValue,
  type HazardCategoryValue,
  type PopLevelValue,
  type SwpDocumentBody,
} from './hafyx-library';

// Browser-safe Zod schemas, types, approval state machine helpers, CSV & HTML sanitizers.
// Strictly NO node:* or next/headers imports.

export const ASSESSMENT_STATUSES = [
  'DRAFT',
  'SUBMITTED',
  'REVIEWED',
  'APPROVED',
  'REJECTED',
] as const;
export type AssessmentStatusValue = (typeof ASSESSMENT_STATUSES)[number];

export const APPROVAL_STAGES = ['ASSESSOR', 'REVIEWER', 'APPROVER'] as const;
export type ApprovalStageValue = (typeof APPROVAL_STAGES)[number];

export const APPROVAL_DECISIONS = [
  'SUBMITTED',
  'APPROVED',
  'REJECTED',
  'REVISION_REQUESTED',
] as const;
export type ApprovalDecisionValue = (typeof APPROVAL_DECISIONS)[number];

const optionalTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined));

const optionalNullableTrimmed = (max: number) =>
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

const nullableDateInput = z
  .union([z.string(), z.null()])
  .optional()
  .transform((v) => {
    if (v === undefined) return undefined;
    if (v === null || v.trim() === '') return null;
    const d = new Date(v.trim());
    if (Number.isNaN(d.getTime())) return 'INVALID_DATE' as const;
    return d;
  })
  .refine((v) => v !== 'INVALID_DATE', { message: 'Invalid date value' });

export const loadDemoSchema = z.object({
  loadDemo: z.literal(true),
  orgId: optionalTrimmed(64),
});

export const createAssessmentSchema = z.object({
  loadDemo: z.literal(false).optional(),
  orgId: optionalTrimmed(64),
  referenceNo: optionalTrimmed(80),
  industry: z.string().trim().min(2, 'Select or enter an industry').max(160),
  processName: z.string().trim().min(2, 'Process name is required').max(180),
  department: optionalTrimmed(120),
  location: z.string().trim().min(1, 'Workplace location is required').max(180),
  assessmentDate: optionalDateInput,
  description: optionalTrimmed(2000),
  equipmentList: z.array(z.string().trim().min(1).max(160)).max(50).default([]),
  activities: z
    .array(
      z.object({
        name: z.string().trim().min(1, 'Activity name is required').max(200),
        description: optionalTrimmed(1000),
        equipment: z.array(z.string().trim().min(1).max(160)).max(50).optional(),
      })
    )
    .max(50)
    .optional(),
});

export const updateAssessmentSchema = z.object({
  industry: z.string().trim().min(2).max(160).optional(),
  processName: z.string().trim().min(2).max(180).optional(),
  department: optionalNullableTrimmed(120),
  location: optionalNullableTrimmed(180),
  assessmentDate: optionalDateInput,
  description: optionalNullableTrimmed(2000),
  equipmentList: z.array(z.string().trim().min(1).max(160)).max(50).optional(),
  revision: z.number().int().min(0).max(999).optional(),
});

export const activityMutationSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('ADD_ACTIVITY'),
    name: z.string().trim().min(1, 'Activity name is required').max(200),
    description: optionalTrimmed(1000),
    equipment: z.array(z.string().trim().min(1).max(160)).max(50).optional(),
  }),
  z.object({
    action: z.literal('MARK_CATEGORY_NA'),
    activityId: z.string().trim().min(1),
    category: z.enum(HAZARD_CATEGORIES),
    reason: z.string().trim().min(3, 'Provide a reason before marking N/A').max(500),
  }),
  z.object({
    action: z.literal('CLEAR_CATEGORY_NA'),
    activityId: z.string().trim().min(1),
    category: z.enum(HAZARD_CATEGORIES),
  }),
  z.object({
    action: z.literal('DELETE_ACTIVITY'),
    activityId: z.string().trim().min(1),
  }),
]);

export const controlInputSchema = z.object({
  id: optionalTrimmed(64),
  popLevel: z.enum(POP_LEVELS),
  description: z.string().trim().min(1, 'Control description is required').max(1000),
  status: z.enum(CONTROL_STATUSES).default('PROPOSED'),
  ownerId: z
    .string()
    .trim()
    .max(64)
    .nullable()
    .optional()
    .transform((v) => (v === '' ? null : v)),
  dueDate: nullableDateInput,
});

export const upsertHazardSchema = z
  .object({
    hazardId: optionalTrimmed(64),
    activityId: z.string().trim().min(1, 'Activity ID is required'),
    category: z.enum(HAZARD_CATEGORIES),
    hazardText: z.string().trim().min(2, 'Hazard is required').max(500),
    eventText: z.string().trim().min(2, 'Event is required').max(500),
    consequenceText: z.string().trim().min(2, 'Consequence is required').max(500),
    existingControl: z.string().trim().min(2, 'Existing control is required').max(2000),
    table1Factors: z
      .array(z.string().trim().min(1).max(40))
      .min(1, 'Select at least one Table 1 factor')
      .max(10),
    supportNotes: optionalNullableTrimmed(2000),
    likelihood: z.number().int().min(1).max(5),
    severity: z.number().int().min(1).max(5),
    residualL: z.number().int().min(1).max(5).nullable().optional(),
    residualS: z.number().int().min(1).max(5).nullable().optional(),
    remarks: optionalNullableTrimmed(2000),
    popNA: z.boolean().optional(),
    popNAReason: optionalTrimmed(500),
    controls: z.array(controlInputSchema).max(30).default([]),
    saveSwpSnapshot: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.popNA && !data.popNAReason) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['popNAReason'],
        message: 'Provide a reason when marking POP as N/A',
      });
    }
    if ((data.residualL && !data.residualS) || (!data.residualL && data.residualS)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['residualL'],
        message: 'Provide both residual L′ and S′',
      });
    }
  });

export const approvalActionSchema = z
  .object({
    stage: z.enum(APPROVAL_STAGES),
    decision: z.enum(APPROVAL_DECISIONS),
    comment: optionalTrimmed(1000),
  })
  .superRefine((data, ctx) => {
    if (
      (data.decision === 'REJECTED' || data.decision === 'REVISION_REQUESTED') &&
      (!data.comment || data.comment.trim().length < 3)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['comment'],
        message: 'A comment is required when rejecting or requesting revision',
      });
    }
  });

export const updateActionControlSchema = z.object({
  controlId: z.string().trim().min(1, 'Control ID is required'),
  status: z.enum(CONTROL_STATUSES).optional(),
  ownerId: z
    .string()
    .trim()
    .max(64)
    .nullable()
    .optional()
    .transform((v) => (v === '' ? null : v)),
  dueDate: nullableDateInput,
  description: z.string().trim().min(1).max(1000).optional(),
});

export const swpSnapshotSchema = z.object({
  activityId: z.string().trim().min(1, 'Activity ID is required'),
});

export interface ApprovalTransitionResult {
  valid: boolean;
  nextStatus?: AssessmentStatusValue;
  shouldLock?: boolean;
  error?: string;
}

/**
 * Enforces the DOSH HIRARC 3-stage approval state machine:
 * DRAFT (or REJECTED) -> SUBMITTED (ASSESSOR/SUBMITTED)
 * SUBMITTED -> REVIEWED (REVIEWER/APPROVED) | DRAFT (REVIEWER/REVISION_REQUESTED) | REJECTED (REVIEWER/REJECTED)
 * REVIEWED -> APPROVED + locked (APPROVER/APPROVED) | DRAFT (APPROVER/REVISION_REQUESTED) | REJECTED (APPROVER/REJECTED)
 */
export function evaluateApprovalTransition(
  currentStatus: AssessmentStatusValue,
  stage: ApprovalStageValue,
  decision: ApprovalDecisionValue,
  comment?: string | null
): ApprovalTransitionResult {
  if (currentStatus === 'APPROVED') {
    return { valid: false, error: 'Approved assessment is locked and cannot transition further' };
  }

  if (
    (decision === 'REJECTED' || decision === 'REVISION_REQUESTED') &&
    (!comment || comment.trim().length < 3)
  ) {
    return {
      valid: false,
      error: 'A review comment (at least 3 characters) is required when rejecting or requesting revision',
    };
  }

  if (currentStatus === 'DRAFT' || currentStatus === 'REJECTED') {
    if (stage === 'ASSESSOR' && decision === 'SUBMITTED') {
      return { valid: true, nextStatus: 'SUBMITTED', shouldLock: false };
    }
    return {
      valid: false,
      error: `Assessment in ${currentStatus} status can only be SUBMITTED by the Assessor`,
    };
  }

  if (currentStatus === 'SUBMITTED') {
    if (stage !== 'REVIEWER') {
      return { valid: false, error: 'Submitted assessment awaits Reviewer action' };
    }
    if (decision === 'APPROVED') {
      return { valid: true, nextStatus: 'REVIEWED', shouldLock: false };
    }
    if (decision === 'REVISION_REQUESTED') {
      return { valid: true, nextStatus: 'DRAFT', shouldLock: false };
    }
    if (decision === 'REJECTED') {
      return { valid: true, nextStatus: 'REJECTED', shouldLock: false };
    }
    return { valid: false, error: 'Reviewer must approve, request revision, or reject' };
  }

  if (currentStatus === 'REVIEWED') {
    if (stage !== 'APPROVER') {
      return { valid: false, error: 'Reviewed assessment awaits final Approver action' };
    }
    if (decision === 'APPROVED') {
      return { valid: true, nextStatus: 'APPROVED', shouldLock: true };
    }
    if (decision === 'REVISION_REQUESTED') {
      return { valid: true, nextStatus: 'DRAFT', shouldLock: false };
    }
    if (decision === 'REJECTED') {
      return { valid: true, nextStatus: 'REJECTED', shouldLock: false };
    }
    return { valid: false, error: 'Approver must approve, request revision, or reject' };
  }

  return { valid: false, error: `Unsupported assessment status: ${currentStatus}` };
}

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

/**
 * Escapes all HTML special characters to prevent XSS in printable HTML responses.
 */
export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"'/]/g, (ch) => {
    switch (ch) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      case "'":
        return '&#39;';
      case '/':
        return '&#x2F;';
      default:
        return ch;
    }
  });
}

export interface NaCategoryEntry {
  reason: string;
  markedAt?: string;
}

export interface SerializedControl {
  id: string;
  hazardId: string;
  popLevel: PopLevelValue;
  description: string;
  status: ControlStatusValue;
  ownerId: string | null;
  ownerName: string | null;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SerializedHazard {
  id: string;
  activityId: string;
  category: HazardCategoryValue;
  hazardText: string;
  eventText: string;
  consequenceText: string;
  existingControl: string | null;
  table1Factors: string[];
  supportNotes: string | null;
  likelihood: number;
  severity: number;
  rmn: number;
  residualL: number | null;
  residualS: number | null;
  residualRmn: number | null;
  remarks: string | null;
  controls: SerializedControl[];
  createdAt: string;
  updatedAt: string;
}

export interface SerializedSwpDocument {
  id: string;
  activityId: string;
  title: string;
  isFinal: boolean;
  bodyJson: SwpDocumentBody;
  createdAt: string;
  updatedAt: string;
}

export interface SerializedActivity {
  id: string;
  assessmentId: string;
  seq: number;
  name: string;
  description: string | null;
  equipment: string[];
  naCategories: Partial<Record<HazardCategoryValue, NaCategoryEntry>>;
  hazards: SerializedHazard[];
  swpDocuments: SerializedSwpDocument[];
}

export interface SerializedApprovalStep {
  id: string;
  stage: ApprovalStageValue;
  decision: ApprovalDecisionValue;
  actorId: string;
  actorName: string;
  actorEmail: string;
  comment: string | null;
  decidedAt: string;
}

export interface SerializedAssessment {
  id: string;
  orgId: string;
  organisationName: string;
  referenceNo: string;
  revision: number;
  status: AssessmentStatusValue;
  industry: string;
  processName: string;
  department: string | null;
  location: string | null;
  assessmentDate: string;
  description: string | null;
  equipmentList: string[];
  assessorId: string | null;
  assessorName: string | null;
  lockedAt: string | null;
  createdAt: string;
  updatedAt: string;
  activities: SerializedActivity[];
  approvalSteps: SerializedApprovalStep[];
}

export interface SerializedActionItem extends SerializedControl {
  assessmentId: string;
  assessmentReferenceNo: string;
  assessmentProcessName: string;
  assessmentStatus: AssessmentStatusValue;
  activityId: string;
  activityName: string;
  hazardCategory: HazardCategoryValue;
  hazardText: string;
  rmn: number;
  residualRmn: number | null;
}

export interface AssignableUserOption {
  id: string;
  fullName: string;
  email: string;
  roleLabel: string;
}
