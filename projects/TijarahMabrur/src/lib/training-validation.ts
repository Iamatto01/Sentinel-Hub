import { z } from 'zod';

export const STAFF_ROLES = ['NONE', 'SUPER_ADMIN', 'TMSB_ADMIN', 'TECHNICIAN'] as const;
export type StaffRoleValue = (typeof STAFF_ROLES)[number];

export const CLIENT_ROLES = ['CLIENT_ADMIN', 'CLIENT_USER'] as const;
export type ClientRoleValue = (typeof CLIENT_ROLES)[number];

export const REGISTRATION_STATUSES = ['PENDING', 'CONFIRMED', 'CANCELLED'] as const;
export type RegistrationStatusValue = (typeof REGISTRATION_STATUSES)[number];

export const LEAD_STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED', 'CLOSED'] as const;
export type LeadStatusValue = (typeof LEAD_STATUSES)[number];

export const CONTRACT_STATUSES = ['ACTIVE', 'PENDING', 'EXPIRED', 'SUSPENDED'] as const;
export type ContractStatusValue = (typeof CONTRACT_STATUSES)[number];

export const COURSE_CATEGORIES = [
  'Boiler & Steam Operations',
  'Lifting & Crane Safety',
  'Pressure Vessel & PMT',
  'HIRARC & Risk Management',
  'OSH Legislation & DOSH Compliance',
  'Confined Space & Work at Height',
  'General Industrial Safety',
] as const;

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugifyCourseTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined));

const requiredDateInput = (label: string) =>
  z
    .union([z.string(), z.date()])
    .transform((v) => {
      if (v instanceof Date) {
        return Number.isNaN(v.getTime()) ? ('INVALID_DATE' as const) : v;
      }
      const trimmed = v.trim();
      if (!trimmed) return 'INVALID_DATE' as const;
      const d = new Date(trimmed);
      return Number.isNaN(d.getTime()) ? ('INVALID_DATE' as const) : d;
    })
    .refine((v): v is Date => v instanceof Date, { message: `${label} must be a valid date` });

const optionalDateInput = z
  .union([z.string(), z.date(), z.null()])
  .optional()
  .transform((v) => {
    if (v === undefined || v === null) return undefined;
    if (v instanceof Date) {
      return Number.isNaN(v.getTime()) ? ('INVALID_DATE' as const) : v;
    }
    const trimmed = v.trim();
    if (!trimmed) return undefined;
    const d = new Date(trimmed);
    return Number.isNaN(d.getTime()) ? ('INVALID_DATE' as const) : d;
  })
  .refine((v) => v !== 'INVALID_DATE', { message: 'Invalid date value' })
  .transform((v) => (v instanceof Date ? v : undefined));

export const courseOutlineModuleSchema = z.object({
  title: z.string().trim().min(1, 'Module title is required').max(160),
  topics: z.array(z.string().trim().min(1).max(240)).max(30).default([]),
});

export const courseOutlineSchema = z.object({
  learningOutcomes: z.array(z.string().trim().min(1).max(280)).max(25).default([]),
  targetAudience: optionalTrimmedString(400),
  prerequisites: optionalTrimmedString(400),
  modules: z.array(courseOutlineModuleSchema).max(25).default([]),
});

export type CourseOutline = z.infer<typeof courseOutlineSchema>;

export function parseCourseOutline(raw: unknown): CourseOutline {
  const parsed = courseOutlineSchema.safeParse(raw);
  if (parsed.success) {
    return parsed.data;
  }
  return {
    learningOutcomes: [],
    modules: [],
  };
}

export const createCourseSessionSchema = z
  .object({
    startDate: requiredDateInput('Start date'),
    endDate: requiredDateInput('End date'),
    venue: z.string().trim().min(2, 'Venue is required').max(200),
    capacity: z
      .union([z.number(), z.string()])
      .transform((v) => {
        const n = typeof v === 'number' ? v : Number.parseInt(v.trim(), 10);
        return Number.isFinite(n) ? n : Number.NaN;
      })
      .refine((v) => Number.isInteger(v) && v >= 1 && v <= 500, {
        message: 'Capacity must be an integer between 1 and 500',
      }),
  })
  .refine((data) => data.endDate.getTime() >= data.startDate.getTime(), {
    message: 'End date must be on or after the start date',
    path: ['endDate'],
  });

export const updateCourseSessionSchema = z
  .object({
    id: z.string().trim().min(1, 'Session ID is required').max(64),
    startDate: requiredDateInput('Start date').optional(),
    endDate: requiredDateInput('End date').optional(),
    venue: z.string().trim().min(2, 'Venue is required').max(200).optional(),
    capacity: z
      .union([z.number(), z.string()])
      .optional()
      .transform((v) => {
        if (v === undefined || v === '') return undefined;
        const n = typeof v === 'number' ? v : Number.parseInt(v.trim(), 10);
        return Number.isFinite(n) ? n : Number.NaN;
      })
      .refine((v) => v === undefined || (Number.isInteger(v) && v >= 1 && v <= 500), {
        message: 'Capacity must be an integer between 1 and 500',
      }),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.endDate.getTime() >= data.startDate.getTime();
      }
      return true;
    },
    {
      message: 'End date must be on or after the start date',
      path: ['endDate'],
    }
  );

const nullableFeeMyr = z
  .union([z.number(), z.string(), z.null()])
  .optional()
  .transform((v) => {
    if (v === undefined) return undefined;
    if (v === null || v === '') return null;
    const n = typeof v === 'number' ? v : Number.parseInt(v.trim(), 10);
    return Number.isFinite(n) ? n : Number.NaN;
  })
  .refine((v) => v === undefined || v === null || (Number.isInteger(v) && v >= 0 && v <= 1000000), {
    message: 'Course fee (MYR) must be a non-negative integer',
  });

export const createCourseSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, 'Course slug must be at least 2 characters')
    .max(120)
    .regex(SLUG_REGEX, 'Slug must contain lowercase letters, numbers, and hyphens only'),
  title: z.string().trim().min(3, 'Course title is required').max(180),
  category: z.string().trim().min(2, 'Category is required').max(80),
  summary: z.string().trim().min(10, 'Course summary must be at least 10 characters').max(2000),
  outlineJson: courseOutlineSchema.optional().default({ learningOutcomes: [], modules: [] }),
  duration: z.string().trim().min(1, 'Duration is required').max(80),
  feeMyr: nullableFeeMyr,
  hrdCorpClaimable: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(true),
  initialSession: createCourseSessionSchema.optional(),
});

export const patchCourseSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(120)
    .regex(SLUG_REGEX, 'Slug must contain lowercase letters, numbers, and hyphens only')
    .optional(),
  title: z.string().trim().min(3).max(180).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  summary: z.string().trim().min(10).max(2000).optional(),
  outlineJson: courseOutlineSchema.optional(),
  duration: z.string().trim().min(1).max(80).optional(),
  feeMyr: nullableFeeMyr,
  hrdCorpClaimable: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  addSession: createCourseSessionSchema.optional(),
  updateSession: updateCourseSessionSchema.optional(),
  deleteSessionId: z.string().trim().min(1).max(64).optional(),
  updateRegistration: z
    .object({
      id: z.string().trim().min(1).max(64),
      status: z.enum(REGISTRATION_STATUSES, { message: 'Invalid registration status' }),
    })
    .optional(),
});

export const courseRegistrationSchema = z.object({
  sessionId: z.string().trim().min(1, 'Please select a training session').max(64),
  participantName: z.string().trim().min(2, 'Participant name is required').max(140),
  participantEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email('Enter a valid email address')
    .max(180),
  participantPhone: z.string().trim().min(6, 'Phone number is required').max(40),
  companyName: z.string().trim().min(2, 'Company name is required').max(180),
});

export const createOrganisationSchema = z.object({
  name: z.string().trim().min(2, 'Organisation name is required').max(180),
  ssmNo: optionalTrimmedString(60),
  address: optionalTrimmedString(400),
  contractStatus: z.enum(CONTRACT_STATUSES).optional().default('ACTIVE'),
  contractExpiry: optionalDateInput,
  initialSiteName: optionalTrimmedString(120),
  initialSiteAddress: optionalTrimmedString(400),
});

export const createAdminUserSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(180),
  fullName: z.string().trim().min(2, 'Full name is required').max(140),
  phone: optionalTrimmedString(40),
  password: z
    .string()
    .min(10, 'Password must be at least 10 characters')
    .max(256, 'Password is too long'),
  staffRole: z.enum(STAFF_ROLES).optional().default('NONE'),
  orgId: optionalTrimmedString(64),
  clientRole: z.enum(CLIENT_ROLES).optional().default('CLIENT_USER'),
  isActive: z.boolean().optional().default(true),
});

export const updateLeadStatusSchema = z.object({
  id: z.string().trim().min(1, 'Lead ID is required').max(64),
  status: z.enum(LEAD_STATUSES, { message: 'Invalid lead status' }),
});

export interface SerializedCourseSession {
  id: string;
  courseId: string;
  startDate: string;
  endDate: string;
  venue: string;
  capacity: number;
  registeredCount: number;
  remainingSeats: number;
}

export interface SerializedCourseRegistration {
  id: string;
  sessionId: string;
  orgId: string | null;
  participantName: string;
  participantEmail: string;
  participantPhone: string;
  companyName: string;
  status: string;
  createdAt: string;
}

export interface SerializedCourse {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  outlineJson: CourseOutline;
  duration: string;
  feeMyr: number | null;
  hrdCorpClaimable: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  sessions: SerializedCourseSession[];
  registrations?: SerializedCourseRegistration[];
}

export interface SerializedAdminOrganisation {
  id: string;
  name: string;
  ssmNo: string | null;
  address: string | null;
  contractStatus: string;
  contractExpiry: string | null;
  createdAt: string;
  sites: { id: string; name: string; address: string | null }[];
  counts: {
    memberships: number;
    machines: number;
    jobs: number;
    assessments: number;
  };
}

export interface SerializedAdminUser {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  staffRole: StaffRoleValue;
  totpEnabled: boolean;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  memberships: {
    id: string;
    orgId: string;
    orgName: string;
    role: ClientRoleValue;
  }[];
}

export interface SerializedLead {
  id: string;
  source: string;
  companyName: string | null;
  address: string | null;
  contactName: string;
  position: string | null;
  phone: string | null;
  email: string;
  message: string | null;
  status: string;
  createdAt: string;
}

export interface SerializedAuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  ipAddress: string | null;
  beforeJson: unknown;
  afterJson: unknown;
  createdAt: string;
  actor: {
    id: string;
    email: string;
    fullName: string;
    staffRole: StaffRoleValue;
  } | null;
  organisation: {
    id: string;
    name: string;
  } | null;
}
