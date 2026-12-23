import type { StatusWord } from './Status';

/** A ride's place on the ladder from seats left. */
export function rideStatus(seatsLeft: number, total: number, cancelled = false): StatusWord {
  if (cancelled) return 'cancelled';
  if (seatsLeft <= 0) return 'full';
  return seatsLeft < total ? 'filling' : 'open';
}

/**
 * Seat counts for a ride. The Ride Service stores `numSeats` as the seats still
 * free: each booking decrements it and adds a passenger. So the seats offered are
 * what is left plus what is booked.
 */
export function seats(ride: { numSeats: number; passengers: unknown[] }) {
  const booked = ride.passengers.length;
  const left = Math.max(ride.numSeats, 0);
  return { left, booked, total: left + booked };
}

/** Status word for a ride, from its stored seat counts. */
export function statusOf(ride: { numSeats: number; passengers: unknown[]; status?: string }) {
  const { left, total } = seats(ride);
  return rideStatus(left, total, ride.status === 'cancelled');
}
