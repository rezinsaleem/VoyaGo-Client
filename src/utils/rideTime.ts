/**
 * Ride times are stored as display text: `rideTime` as the driver's locale
 * printed it ("02:30 PM", "2:30 pm", "14:30") and `duration` as Google
 * Directions wrote it ("45 mins", "1 hour 5 mins", "1 day 3 hours").
 */

/** Minutes after midnight, or null when the text isn't a time. */
export function parseClock(text: string): number | null {
  const match = text.trim().match(/^(\d{1,2}):(\d{2})\s*([ap])\.?\s*m\.?$|^(\d{1,2}):(\d{2})$/i);
  if (!match) return null;
  let hours = Number(match[1] ?? match[4]);
  const minutes = Number(match[2] ?? match[5]);
  const meridiem = match[3]?.toLowerCase();
  if (meridiem) {
    if (hours < 1 || hours > 12) return null;
    hours = (hours % 12) + (meridiem === 'p' ? 12 : 0);
  }
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

/** Total minutes in a Google duration, or null when nothing can be read. */
export function parseDuration(text: string): number | null {
  const units: Record<string, number> = { day: 1440, hour: 60, hr: 60, min: 1 };
  let total = 0;
  let found = false;
  for (const [, value, unit] of text.matchAll(/(\d+)\s*(day|hour|hr|min)/gi)) {
    total += Number(value) * units[unit.toLowerCase()];
    found = true;
  }
  return found ? total : null;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** "14:05" for minutes after midnight (wraps past midnight). */
export function formatClock(minutes: number): string {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
}

/** Departure as "HH:mm", or the stored text if it can't be read. */
export function departureTime(rideTime: string): string {
  const start = parseClock(rideTime);
  return start === null ? rideTime : formatClock(start);
}

/** Estimated arrival as "HH:mm" (with "+1" for the next day), or '' if unknown. */
export function arrivalTime(rideTime: string, duration: string): string {
  const start = parseClock(rideTime);
  const length = parseDuration(duration);
  if (start === null || length === null) return '';
  const end = start + length;
  const days = Math.floor(end / 1440);
  return formatClock(end) + (days > 0 ? ` +${days}` : '');
}
