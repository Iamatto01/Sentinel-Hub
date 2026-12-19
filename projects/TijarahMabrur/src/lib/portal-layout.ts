import { z } from 'zod';

export const WIDGET_TYPES = [
  'kpi_total',
  'kpi_valid',
  'kpi_expiring',
  'kpi_expired',
  'kpi_jobs',
  'kpi_hirarc',
  'machinery_table',
  'quick_links',
  'notice',
] as const;

export type PortalWidgetType = (typeof WIDGET_TYPES)[number];

export const ACCENT_PRESETS = [
  { name: 'Blue', hex: '#1769ff' },
  { name: 'Green', hex: '#16a34a' },
  { name: 'Amber', hex: '#ca8a04' },
  { name: 'Red', hex: '#dc2626' },
  { name: 'Purple', hex: '#7047eb' },
  { name: 'Navy', hex: '#0a315e' },
  { name: 'Teal', hex: '#0891b2' },
] as const;

export const portalWidgetSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid widget id'),
  type: z.enum(WIDGET_TYPES),
  title: z.string().trim().min(1, 'Widget title is required').max(80),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Accent color must be a 6-digit hex code'),
  bodyText: z.string().max(1000).optional(),
  hidden: z.boolean().optional(),
  x: z.number().int().min(0).max(11),
  y: z.number().int().min(0).max(100),
  w: z.number().int().min(1).max(12),
  h: z.number().int().min(1).max(20),
  minW: z.number().int().min(1).max(12).optional(),
  minH: z.number().int().min(1).max(20).optional(),
});

export type PortalWidget = z.infer<typeof portalWidgetSchema>;

export const portalLayoutSchema = z
  .object({
    widgets: z.array(portalWidgetSchema).min(1).max(24),
  })
  .refine(
    (data) => {
      const ids = new Set(data.widgets.map((w) => w.id));
      return ids.size === data.widgets.length;
    },
    { message: 'Widget IDs must be unique' }
  )
  .refine(
    (data) => data.widgets.every((w) => w.x + w.w <= 12),
    { message: 'Widget exceeds 12-column grid bounds' }
  );

export const DEFAULT_DASHBOARD_WIDGETS: PortalWidget[] = [
  {
    id: 'kpi_total',
    type: 'kpi_total',
    title: 'Total Machinery',
    accentColor: '#1769ff',
    x: 0,
    y: 0,
    w: 2,
    h: 2,
    minW: 2,
    minH: 2,
  },
  {
    id: 'kpi_valid',
    type: 'kpi_valid',
    title: 'Valid (>60 days)',
    accentColor: '#16a34a',
    x: 2,
    y: 0,
    w: 2,
    h: 2,
    minW: 2,
    minH: 2,
  },
  {
    id: 'kpi_expiring',
    type: 'kpi_expiring',
    title: 'Expiring Soon',
    accentColor: '#ca8a04',
    x: 4,
    y: 0,
    w: 2,
    h: 2,
    minW: 2,
    minH: 2,
  },
  {
    id: 'kpi_expired',
    type: 'kpi_expired',
    title: 'Expired',
    accentColor: '#dc2626',
    x: 6,
    y: 0,
    w: 2,
    h: 2,
    minW: 2,
    minH: 2,
  },
  {
    id: 'kpi_jobs',
    type: 'kpi_jobs',
    title: 'Open Jobs',
    accentColor: '#7047eb',
    x: 8,
    y: 0,
    w: 2,
    h: 2,
    minW: 2,
    minH: 2,
  },
  {
    id: 'kpi_hirarc',
    type: 'kpi_hirarc',
    title: 'HIRARC Assessments',
    accentColor: '#0a315e',
    x: 10,
    y: 0,
    w: 2,
    h: 2,
    minW: 2,
    minH: 2,
  },
  {
    id: 'quick_links',
    type: 'quick_links',
    title: 'Quick Actions',
    accentColor: '#1769ff',
    x: 0,
    y: 2,
    w: 4,
    h: 4,
    minW: 3,
    minH: 3,
  },
  {
    id: 'notice_welcome',
    type: 'notice',
    title: 'Announcements & Notes',
    accentColor: '#0891b2',
    bodyText:
      'Welcome to OSHone Portal. Use the sidebar or Quick Actions to manage your machinery register, service reports, calibration certificates, and HAFYX risk assessments.',
    x: 4,
    y: 2,
    w: 8,
    h: 4,
    minW: 3,
    minH: 2,
  },
  {
    id: 'machinery_table',
    type: 'machinery_table',
    title: 'Machinery Overview',
    accentColor: '#0a315e',
    x: 0,
    y: 6,
    w: 12,
    h: 6,
    minW: 4,
    minH: 4,
  },
];

export function parseStoredLayout(raw: unknown): PortalWidget[] {
  if (!raw) return DEFAULT_DASHBOARD_WIDGETS;
  const parsed = portalLayoutSchema.safeParse(raw);
  if (!parsed.success) {
    return DEFAULT_DASHBOARD_WIDGETS;
  }
  return parsed.data.widgets;
}
