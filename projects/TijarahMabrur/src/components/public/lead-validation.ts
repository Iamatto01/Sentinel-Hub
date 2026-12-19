import { z } from 'zod';

export const LEAD_SOURCES = [
  'contract_signup',
  'contact_page',
  'osh_assessment',
  'maintenance',
  'mailing_list',
  'website',
] as const;

export type LeadSource = (typeof LEAD_SOURCES)[number];

const optionalText = (max: number, minIfPresent = 0) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer`)
    .nullish()
    .transform((v) => {
      if (!v) return undefined;
      return v.length > 0 ? v : undefined;
    })
    .refine(
      (v) => v === undefined || v.length >= minIfPresent,
      minIfPresent > 0 ? `Must be at least ${minIfPresent} characters` : undefined
    );

export const createLeadSchema = z.object({
  source: z
    .string()
    .trim()
    .min(2, 'Lead source is required')
    .max(64, 'Lead source is too long')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid lead source format')
    .default('website'),
  companyName: optionalText(200),
  address: optionalText(500),
  contactName: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters)')
    .max(150, 'Name must be 150 characters or fewer'),
  position: optionalText(120),
  phone: optionalText(40, 6),
  email: z
    .string()
    .trim()
    .min(3, 'Email address is required')
    .max(200, 'Email must be 200 characters or fewer')
    .email('Please enter a valid email address')
    .transform((v) => v.toLowerCase()),
  message: optionalText(2000),
});

export type CreateLeadInput = z.input<typeof createLeadSchema>;
export type ParsedLeadInput = z.output<typeof createLeadSchema>;
