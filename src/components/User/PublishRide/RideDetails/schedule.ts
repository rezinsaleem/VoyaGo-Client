import { dayKey } from '../../../../utils/rideDay';
import { parseClock } from '../../../../utils/rideTime';

/* Schedule fields shared by publishing a ride and editing one. */

export const MAX_SEATS = 3; // two in the back, one in front
export const MIN_PRICE = 250;
export const PRICE_STEP = 10;
export const LEAD_HOURS = 3; // rides go up at least three hours before they leave

/** The earliest allowed departure: LEAD_HOURS from now, on the next quarter hour. */
export function earliestDeparture(now = new Date()) {
  const d = new Date(now.getTime() + LEAD_HOURS * 3600_000);
  d.setSeconds(0, 0);
  d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15);
  return d;
}

export const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/** "02:15 PM": the stored display form of a departure time. */
export const clockText = (d: Date) =>
  d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

/**
 * The API reads the calendar day from the date part and the departure from the
 * time part, both as the driver's local wall clock.
 */
export const wallClockIso = (d: Date) =>
  new Date(
    Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()),
  ).toISOString();

/**
 * A stored ride's departure as a local Date: its calendar day (stored at UTC
 * midnight) at its "06:30 AM" time. Midnight if the time can't be read.
 */
export function departureOf(rideDate: string, rideTime: string): Date {
  const [y, m, d] = dayKey(rideDate).split('-').map(Number);
  const minutes = parseClock(rideTime) ?? 0;
  return new Date(y, m - 1, d, Math.floor(minutes / 60), minutes % 60);
}
