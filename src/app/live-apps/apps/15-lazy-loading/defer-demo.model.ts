export const OFFER_DURATION_SECONDS = 30;

export function computeOfferProgressPercent(
  elapsedSeconds: number,
  totalSeconds: number = OFFER_DURATION_SECONDS,
): number {
  if (totalSeconds <= 0) return 0;
  if (elapsedSeconds <= 0) return 100;
  const remaining = Math.max(0, totalSeconds - elapsedSeconds);
  return Math.round((remaining / totalSeconds) * 100);
}

export function computeOfferRemainingSeconds(
  elapsedSeconds: number,
  totalSeconds: number = OFFER_DURATION_SECONDS,
): number {
  if (totalSeconds <= 0) return 0;
  return Math.max(0, totalSeconds - Math.max(0, elapsedSeconds));
}
