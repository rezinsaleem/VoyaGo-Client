import { describe, expect, it } from 'vitest';
import { rideStatus, seats, statusOf } from './rideStatus';

const ride = (numSeats: number, booked: number, status = 'available') => ({
  numSeats,
  passengers: Array.from({ length: booked }, (_, i) => ({ id: `p${i}` })),
  status,
});

describe('seats', () => {
  it('treats numSeats as the seats still free, as the Ride Service stores it', () => {
    // Published with 3 seats, one booked: the service has decremented numSeats to 2.
    expect(seats(ride(2, 1))).toEqual({ left: 2, booked: 1, total: 3 });
  });
  it('never reports negative seats', () => {
    expect(seats(ride(-1, 2)).left).toBe(0);
  });
});

describe('statusOf', () => {
  it('is open when nothing is booked', () => expect(statusOf(ride(3, 0))).toBe('open'));
  it('is filling, not full, with seats still free', () =>
    expect(statusOf(ride(1, 1))).toBe('filling'));
  it('is full when no seats are free', () => expect(statusOf(ride(0, 2))).toBe('full'));
  it('is cancelled whatever the seats', () =>
    expect(statusOf(ride(3, 0, 'cancelled'))).toBe('cancelled'));
});

describe('rideStatus', () => {
  it('reads the ladder from seats left and total', () => {
    expect(rideStatus(3, 3)).toBe('open');
    expect(rideStatus(0, 3)).toBe('full');
  });
});
