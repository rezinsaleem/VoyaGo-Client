import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { adminApi, errorMessage, type Ride } from '../../../api';
import { splitPlace } from '../../../utils/place';
import { dayLabel, dayKey } from '../../../utils/rideDay';
import { departureTime } from '../../../utils/rideTime';
import DataTable, { type Column } from '../../ui/DataTable';
import Status from '../../ui/Status';
import { rideStatus } from '../../ui/rideStatus';
import AdminShell from '../AdminShell';

const RideManage = () => {
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [when, setWhen] = useState<'upcoming' | 'past' | 'all'>('upcoming');

  useEffect(() => {
    adminApi
      .rides()
      .then(setRides)
      .catch((error) => toast.error(errorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  const today = dayKey(new Date());
  const shown = rides.filter((r) =>
    when === 'all'
      ? true
      : when === 'upcoming'
        ? dayKey(r.rideDate) >= today
        : dayKey(r.rideDate) < today,
  );

  const columns: Column<Ride>[] = [
    {
      key: 'route',
      header: 'Route',
      sort: (a, b) =>
        splitPlace(a.start_address).name.localeCompare(splitPlace(b.start_address).name),
      render: (r) => (
        <span className="font-semibold">
          {splitPlace(r.start_address).name} → {splitPlace(r.end_address).name}
        </span>
      ),
    },
    {
      key: 'date',
      header: 'Leaves',
      sort: (a, b) => new Date(a.rideDate).getTime() - new Date(b.rideDate).getTime(),
      render: (r) => (
        <span className="figures whitespace-nowrap">
          {dayLabel(r.rideDate, 'short')} · {departureTime(r.rideTime)}
        </span>
      ),
    },
    {
      key: 'seats',
      header: 'Booked',
      sort: (a, b) => a.passengers.length / a.numSeats - b.passengers.length / b.numSeats,
      render: (r) => (
        <span className="flex items-center gap-3">
          <span className="figures">
            {r.passengers.length}/{r.numSeats}
          </span>
          <Status
            word={rideStatus(
              r.numSeats - r.passengers.length,
              r.numSeats,
              r.status === 'cancelled',
            )}
          />
        </span>
      ),
    },
    {
      key: 'passengers',
      header: 'Passengers',
      render: (r) =>
        r.passengers.length ? (
          <ul className="text-sm">
            {r.passengers.map((p) => (
              <li key={p.id}>
                {p.name}
                {p.phoneNumber && <span className="figures text-tar/70"> · {p.phoneNumber}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <span className="text-sm text-tar/70">None yet</span>
        ),
    },
    {
      key: 'price',
      header: 'Per seat',
      className: 'text-right',
      sort: (a, b) => a.pricePerSeat - b.pricePerSeat,
      render: (r) => <span className="figures font-semibold">₹{r.pricePerSeat}</span>,
    },
  ];

  return (
    <AdminShell
      title="Rides"
      intro={loading ? undefined : `${rides.length} published in total`}
      actions={
        <fieldset className="flex gap-1">
          <legend className="sr-only">Show rides</legend>
          {(['upcoming', 'past', 'all'] as const).map((w) => (
            <label
              key={w}
              className={`letter cursor-pointer border-[3px] px-3 pt-1 text-letter-xs has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-marigold ${
                when === w ? 'border-tar bg-tar text-chalk' : 'border-tar hover:bg-marigold'
              }`}
            >
              <input
                type="radio"
                name="when"
                className="sr-only"
                checked={when === w}
                onChange={() => setWhen(w)}
              />
              {w}
            </label>
          ))}
        </fieldset>
      }
    >
      <DataTable
        key={when}
        label="Rides"
        rows={shown}
        columns={columns}
        rowKey={(r) => r._id}
        loading={loading}
        empty={when === 'upcoming' ? 'No upcoming rides.' : 'No rides here.'}
        search={{
          placeholder: 'Search a town or passenger',
          match: (r, q) =>
            r.start_address.toLowerCase().includes(q) ||
            r.end_address.toLowerCase().includes(q) ||
            r.passengers.some((p) => p.name.toLowerCase().includes(q)),
        }}
      />
    </AdminShell>
  );
};

export default RideManage;
