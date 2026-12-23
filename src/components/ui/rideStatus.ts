import type { StatusWord } from './Status';

/** A ride's place on the ladder from seats left. */
export function rideStatus(seatsLeft: number, total: number, cancelled = false): StatusWord {
  if (cancelled) return 'cancelled';
  if (seatsLeft <= 0) return 'full';
  return seatsLeft < total ? 'filling' : 'open';
}
