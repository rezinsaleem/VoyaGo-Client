import type { UserRide } from '../../../api';
import { dayKey } from '../../../utils/rideDay';
import { parseClock } from '../../../utils/rideTime';

/** Sort key: the ride's day, then its departure ("06:30 AM") in minutes. */
const when = (r: UserRide) =>
  `${dayKey(r.rideDate)} ${String(parseClock(r.rideTime) ?? 0).padStart(4, '0')}`;

/**
 * Trips from today on (soonest first, cancelled ones included so a passenger
 * sees the news) and earlier trips (latest first). `today` is a local day key.
 */
export function splitTrips(rides: UserRide[], today: string) {
  const upcoming = rides.filter((r) => dayKey(r.rideDate) >= today);
  const past = rides.filter((r) => dayKey(r.rideDate) < today);
  upcoming.sort((a, b) => when(a).localeCompare(when(b)));
  past.sort((a, b) => when(b).localeCompare(when(a)));
  return { upcoming, past };
}
