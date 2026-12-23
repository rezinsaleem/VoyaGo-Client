/**
 * Ride days travel as the calendar day at UTC midnight ("2026-12-24T00:00:00Z"
 * means 24 December wherever you are). Compare and print them in UTC so the day
 * doesn't shift with the browser's time zone.
 */
export const dayKey = (iso: string | Date) => new Date(iso).toISOString().slice(0, 10);

export const dayLabel = (iso: string | Date, weekday: 'long' | 'short' = 'long') =>
  new Date(iso).toLocaleDateString('en-IN', {
    weekday,
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });

/** Today's key, as a ride day: the local calendar date (not the UTC one). */
export const todayKey = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
