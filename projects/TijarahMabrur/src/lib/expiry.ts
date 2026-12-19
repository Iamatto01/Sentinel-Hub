export type ExpiryStatus = 'GREEN' | 'YELLOW' | 'RED';

export interface ExpiryEvaluation {
  status: ExpiryStatus;
  daysRemaining: number | null;
}

const MS_PER_DAY = 86_400_000;

/**
 * Evaluate certificate/inspection expiry dynamically from the expiry date.
 * - GREEN: strictly more than `warningDays` remaining
 * - YELLOW: 1 to `warningDays` days remaining
 * - RED: expired (0 or fewer days remaining) or missing expiry date
 */
export function getExpiryStatus(
  expiryDate: Date | string | null | undefined,
  warningDays = Number.parseInt(process.env.EXPIRY_WARNING_DAYS || '60', 10),
  now: Date = new Date()
): ExpiryEvaluation {
  if (!expiryDate) {
    return { status: 'RED', daysRemaining: null };
  }

  const parsed = expiryDate instanceof Date ? expiryDate : new Date(expiryDate);
  if (Number.isNaN(parsed.getTime())) {
    return { status: 'RED', daysRemaining: null };
  }

  const threshold = Number.isFinite(warningDays) && warningDays > 0 ? warningDays : 60;

  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const targetUtc = Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate());
  const daysRemaining = Math.floor((targetUtc - todayUtc) / MS_PER_DAY);

  if (daysRemaining <= 0) {
    return { status: 'RED', daysRemaining };
  }
  if (daysRemaining <= threshold) {
    return { status: 'YELLOW', daysRemaining };
  }
  return { status: 'GREEN', daysRemaining };
}
