import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { rideApi, type RideSearch } from '../../../../api';
import { Ride } from '../../../../interfaces/interface';
import { splitPlace } from '../../../../utils/place';
import { paintClass } from '../../../ui/paint';
import Reveal from '../../../ui/Reveal';
import Footer from '../../Home/Footer';
import Navbar from '../../Home/Navbar';
import RideCard from './RideCard';
import { dayKey, dayLabel } from '../../../../utils/rideDay';

type Sort =
  'nearest' | 'lowest_price' | 'shortest_ride' | 'departure_proximity' | 'arrival_proximity';

const SORTS: [Sort, string][] = [
  ['nearest', 'Best match'],
  ['lowest_price', 'Lowest price'],
  ['shortest_ride', 'Shortest ride'],
  ['departure_proximity', 'Closest pickup'],
  ['arrival_proximity', 'Closest drop-off'],
];

const km = (distance: string) => Number(distance.replace(/,/g, '').split(' ')[0]) || 0;

function sorted(rides: Ride[], sort: Sort): Ride[] {
  const list = [...rides];
  switch (sort) {
    case 'lowest_price':
      return list.sort((a, b) => a.pricePerSeat - b.pricePerSeat);
    case 'shortest_ride':
      return list.sort((a, b) => km(a.distance) - km(b.distance));
    case 'departure_proximity':
      return list.sort((a, b) => a.startDistance - b.startDistance);
    case 'arrival_proximity':
      return list.sort((a, b) => a.endDistance - b.endDistance);
    default:
      return list; // the server returns the nearest first
  }
}

const RideResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  // Set by the search form; missing if this page is opened directly or reloaded.
  const searchData: RideSearch | undefined = location.state?.searchData;
  const searchDate = useMemo(() => new Date(searchData?.date ?? Date.now()), [searchData]);
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<Sort>('nearest');

  useEffect(() => {
    if (!searchData) {
      navigate('/ride-home', { replace: true });
      return;
    }
    let ignore = false;
    rideApi
      .search(searchData)
      .then((data) => !ignore && setRides(data))
      .catch(() => !ignore && toast.error('Could not load rides. Please try again.'))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [searchData, navigate]);

  const sameDay = (r: Ride) => dayKey(r.rideDate) === dayKey(searchDate);
  const onDay = sorted(rides.filter(sameDay), sort);
  const later = sorted(
    rides.filter((r) => dayKey(r.rideDate) > dayKey(searchDate)),
    sort,
  );
  const from = splitPlace(searchData?.start_address).name;
  const to = splitPlace(searchData?.end_address).name;

  return (
    <div className="flex min-h-screen flex-col bg-chalk">
      <Navbar />
      <header className="bg-enamel text-chalk">
        <div className="mx-auto max-w-board px-5 pb-10 pt-10 md:px-10">
          <h1 className="letter brush-in text-letter-lg md:text-[4.5rem] md:leading-[0.9]">
            {from || 'Your start'}{' '}
            <span aria-hidden className="text-vermilion">
              →
            </span>
            <span className="sr-only">to</span>{' '}
            <span className="text-marigold">{to || 'your destination'}</span>
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-lg text-chalk/85">
            <span>{dayLabel(searchDate)}</span>
            {!loading && (
              <span>
                {onDay.length} {onDay.length === 1 ? 'ride' : 'rides'} that day
                {later.length > 0 && `, ${later.length} later`}
              </span>
            )}
            <Link to="/ride-home" className="font-semibold text-marigold underline">
              Change search
            </Link>
          </p>
        </div>
        <div className="tape-strip" aria-hidden />
      </header>

      <main className="mx-auto w-full max-w-board flex-1 px-5 py-10 md:px-10">
        {rides.length > 1 && (
          <fieldset className="mb-8">
            <legend className="field-label mb-3">Sort rides</legend>
            <div className="flex flex-wrap gap-2">
              {SORTS.map(([value, label]) => (
                <label key={value} className="cursor-pointer">
                  <input
                    type="radio"
                    name="sort"
                    value={value}
                    checked={sort === value}
                    onChange={() => setSort(value)}
                    className="peer sr-only"
                  />
                  <span className="letter inline-block border-[3px] border-tar bg-chalk px-4 pb-1.5 pt-2 text-letter-xs transition-colors hover:bg-chalk-deep peer-checked:bg-tar peer-checked:text-chalk peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-marigold">
                    {label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {loading ? (
          <div role="status" aria-label="Loading rides" className="space-y-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="panel h-44 animate-pulse bg-chalk-deep" />
            ))}
          </div>
        ) : (
          <>
            {onDay.length > 0 ? (
              <ul className="space-y-5">
                {onDay.map((ride, i) => (
                  <li key={ride._id}>
                    <Reveal delay={Math.min(i, 4) * 0.05}>
                      <RideCard ride={ride} />
                    </Reveal>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="panel flex flex-col items-start gap-4 p-8 md:p-10">
                <p className="letter text-letter-md text-enamel">No rides on this day yet</p>
                <p className="max-w-xl text-tar/75">
                  Nobody has published a ride from {from || 'here'} to {to || 'there'} for{' '}
                  {dayLabel(searchDate)}.{' '}
                  {later.length > 0
                    ? 'There are rides on later days below.'
                    : 'Try a different day, or a larger town nearby.'}
                </p>
                <Link to="/ride-home" className={paintClass('vermilion', 'sm')}>
                  Search again
                </Link>
              </div>
            )}

            {later.length > 0 && (
              <section className="mt-14" aria-labelledby="later-title">
                <h2 id="later-title" className="letter mb-5 text-letter-md text-enamel">
                  Later departures
                </h2>
                <ul className="space-y-5">
                  {later.map((ride) => (
                    <li key={ride._id}>
                      <Reveal>
                        <RideCard ride={ride} />
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default RideResults;
