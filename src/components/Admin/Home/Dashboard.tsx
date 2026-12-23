import { useEffect, useState } from 'react';
import { FaArrowRight } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminApi, errorMessage, type AdminUser, type Ride } from '../../../api';
import { splitPlace } from '../../../utils/place';
import { dayKey, dayLabel, todayKey } from '../../../utils/rideDay';
import { departureTime } from '../../../utils/rideTime';
import Reveal from '../../ui/Reveal';
import { seats } from '../../ui/rideStatus';
import AdminShell from '../AdminShell';

const inr = new Intl.NumberFormat('en-IN');

function Figure({
  label,
  value,
  note,
  to,
}: {
  label: string;
  value: string;
  note?: string;
  to?: string;
}) {
  const body = (
    <>
      <p className="field-label">{label}</p>
      <p className="figures letter mt-1 text-[3.25rem] leading-none text-enamel">{value}</p>
      {note && <p className="mt-1 text-sm text-tar/70">{note}</p>}
    </>
  );
  return to ? (
    <Link to={to} className="panel block p-5 transition-colors hover:bg-chalk-deep">
      {body}
    </Link>
  ) : (
    <div className="panel p-5">{body}</div>
  );
}

const Dashboard = () => {
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [rides, setRides] = useState<Ride[] | null>(null);

  useEffect(() => {
    Promise.all([adminApi.users(), adminApi.rides()])
      .then(([u, r]) => {
        setUsers(u);
        setRides(r);
      })
      .catch((error) => toast.error(errorMessage(error)));
  }, []);

  if (!users || !rides) {
    return (
      <AdminShell title="Dashboard">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4" aria-label="Loading">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse bg-chalk-deep motion-reduce:animate-none" />
          ))}
        </div>
      </AdminShell>
    );
  }

  const today = todayKey();
  const upcoming = rides
    .filter((r) => dayKey(r.rideDate) >= today)
    .sort((a, b) => new Date(a.rideDate).getTime() - new Date(b.rideDate).getTime());
  const pending = users.filter((u) => u.isVerified === 'pending');
  const verified = users.filter((u) => u.isVerified === 'true').length;
  const seatsBooked = rides.reduce((n, r) => n + r.passengers.length, 0);
  const seatsOffered = rides.reduce((n, r) => n + seats(r).total, 0);
  const fares = rides.reduce((n, r) => n + r.passengers.length * r.pricePerSeat, 0);

  return (
    <AdminShell title="Dashboard" intro={`Today is ${dayLabel(new Date(`${today}T00:00:00Z`))}.`}>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Figure
          label="Accounts"
          value={inr.format(users.length)}
          note={`${verified} with a checked ID`}
          to="/admin/user-management"
        />
        <Figure
          label="ID checks waiting"
          value={inr.format(pending.length)}
          note={pending.length ? 'Review them next' : 'All caught up'}
          to="/admin/ID-approval"
        />
        <Figure
          label="Upcoming rides"
          value={inr.format(upcoming.length)}
          note={`${inr.format(rides.length)} published in total`}
          to="/admin/ride-management"
        />
        <Figure
          label="Seats booked"
          value={inr.format(seatsBooked)}
          note={`of ${inr.format(seatsOffered)} offered · ₹${inr.format(fares)} in fares`}
        />
      </div>

      <div className="mt-10 grid gap-8 xl:grid-cols-2">
        <Reveal as="section" className="panel">
          <h2 className="letter flex items-center justify-between border-b-[3px] border-tar px-5 pb-1.5 pt-3 text-letter-sm text-enamel">
            Waiting for an ID check
          </h2>
          {pending.length === 0 ? (
            <p className="p-5 text-tar/70">Nobody is waiting.</p>
          ) : (
            <ul className="divide-y-2 divide-tar/10">
              {pending.slice(0, 6).map((u) => (
                <li key={u._id}>
                  <Link
                    to={`/admin/users/${u._id}`}
                    className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-chalk-deep"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{u.name}</span>
                      <span className="block truncate text-sm text-tar/70">{u.email}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-2 font-semibold text-enamel">
                      Review <FaArrowRight aria-hidden className="text-sm" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        <Reveal as="section" delay={0.06} className="panel">
          <h2 className="letter border-b-[3px] border-tar px-5 pb-1.5 pt-3 text-letter-sm text-enamel">
            Next departures
          </h2>
          {upcoming.length === 0 ? (
            <p className="p-5 text-tar/70">No rides coming up.</p>
          ) : (
            <ul className="divide-y-2 divide-tar/10">
              {upcoming.slice(0, 6).map((r) => (
                <li
                  key={r._id}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-3 sm:grid-cols-[9rem_1fr_auto]"
                >
                  <span className="figures order-1 text-sm">
                    {dayLabel(r.rideDate, 'short')}
                    <span className="block font-semibold">{departureTime(r.rideTime)}</span>
                  </span>
                  <span className="order-3 col-span-2 font-semibold sm:order-2 sm:col-span-1 sm:truncate">
                    {splitPlace(r.start_address).name} → {splitPlace(r.end_address).name}
                  </span>
                  <span className="figures order-2 text-right text-sm text-tar/70 sm:order-3">
                    {seats(r).booked}/{seats(r).total} booked
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </div>
    </AdminShell>
  );
};

export default Dashboard;
