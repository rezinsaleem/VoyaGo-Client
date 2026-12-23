import { parseClock } from './rideTime';

/** VoyaGo serves India: ride days and times are Indian Standard Time (UTC+5:30). */
const IST_OFFSET_MINUTES = 330;
/** Cancel at least this long before departure for a full refund (the server decides; this explains). */
export const FREE_CANCELLATION_HOURS = 24;

/** The moment a ride leaves: its stored day at its time, read as Indian time. */
export function departureInstant(rideDate: string, rideTime: string): Date | null {
  const day = new Date(rideDate);
  const minutes = parseClock(rideTime);
  if (Number.isNaN(day.getTime()) || minutes === null) return null;
  const midnightUtc = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate());
  return new Date(midnightUtc + (minutes - IST_OFFSET_MINUTES) * 60_000);
}

/** Whether cancelling now gets a full refund, and until when it would. */
export function cancellationTerms(rideDate: string, rideTime: string, now = new Date()) {
  const departure = departureInstant(rideDate, rideTime);
  if (!departure) return { refundable: false, refundableUntil: null };
  const refundableUntil = new Date(departure.getTime() - FREE_CANCELLATION_HOURS * 3600_000);
  return { refundable: now <= refundableUntil, refundableUntil };
}
