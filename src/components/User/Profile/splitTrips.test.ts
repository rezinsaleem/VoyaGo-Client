import { describe, expect, it } from 'vitest';
import type { UserRide } from '../../../api';
import { splitTrips } from './splitTrips';

const ride = (id: string, day: string, time: string, status: UserRide['status'] = 'available') =>
  ({ _id: id, rideDate: `${day}T00:00:00.000Z`, rideTime: time, status }) as UserRide;

describe('splitTrips', () => {
  const today = '2026-12-24';

  it('puts today and later under upcoming, soonest first by day and time', () => {
    const { upcoming } = splitTrips(
      [
        ride('c', '2026-12-25', '09:00 AM'),
        ride('b', today, '02:15 PM'),
        ride('a', today, '06:30 AM'),
      ],
      today,
    );
    expect(upcoming.map((r) => r._id)).toEqual(['a', 'b', 'c']);
  });

  it('keeps a cancelled upcoming ride in upcoming, so a passenger sees it', () => {
    const { upcoming } = splitTrips([ride('x', '2026-12-26', '08:00 AM', 'cancelled')], today);
    expect(upcoming).toHaveLength(1);
  });

  it('lists earlier trips latest first', () => {
    const { past } = splitTrips(
      [ride('old', '2026-11-01', '09:00 AM'), ride('recent', '2026-12-20', '07:00 AM')],
      today,
    );
    expect(past.map((r) => r._id)).toEqual(['recent', 'old']);
  });
});
