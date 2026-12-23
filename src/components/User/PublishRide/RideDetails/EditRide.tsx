import { useEffect, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { FaLock } from 'react-icons/fa';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { errorMessage, rideApi } from '../../../../api';
import type { Ride } from '../../../../api';
import { useAppSelector } from '../../../../service/redux/hooks';
import { splitPlace } from '../../../../utils/place';
import { dayKey, dayLabel, todayKey } from '../../../../utils/rideDay';
import Button, { PaintedLink } from '../../../ui/Button';
import { seats } from '../../../ui/rideStatus';
import Footer from '../../Home/Footer';
import Navbar from '../../Home/Navbar';
import Stepper from './Stepper';
import {
  MAX_SEATS,
  MIN_PRICE,
  PRICE_STEP,
  clockText,
  departureOf,
  earliestDeparture,
  sameDay,
  wallClockIso,
} from './schedule';

type Load = { state: 'loading' } | { state: 'missing' } | { state: 'ready'; ride: Ride };

/**
 * The driver changes their ride. The route is fixed; once anyone has booked,
 * the price and the day are fixed too (the server enforces the same rules).
 */
export default function EditRide() {
  const [params] = useSearchParams();
  const rideId = params.get('ride') ?? '';
  const userId = useAppSelector((state) => state.user.userId);
  const [load, setLoad] = useState<Load>({ state: 'loading' });

  useEffect(() => {
    if (!rideId) return setLoad({ state: 'missing' });
    let ignore = false;
    rideApi
      .get(rideId)
      .then((ride) => {
        if (ignore) return;
        const editable =
          ride?.riderId === userId &&
          ride.status !== 'cancelled' &&
          dayKey(ride.rideDate) >= todayKey();
        setLoad(editable ? { state: 'ready', ride } : { state: 'missing' });
      })
      .catch(() => !ignore && setLoad({ state: 'missing' }));
    return () => {
      ignore = true;
    };
  }, [rideId, userId]);

  const ride = load.state === 'ready' ? load.ride : null;

  return (
    <div className="flex min-h-screen flex-col bg-chalk">
      <Navbar />
      <header className="bg-enamel text-chalk">
        <div className="mx-auto max-w-board px-5 pb-10 pt-10 md:px-10">
          <p className="text-lg text-chalk/85">Edit your ride</p>
          <h1 className="letter brush-in mt-2 text-letter-lg md:text-[4.5rem] md:leading-[0.9]">
            {ride ? (
              <>
                {splitPlace(ride.start_address).name}{' '}
                <span aria-hidden className="text-vermilion">
                  →
                </span>
                <span className="sr-only">to</span>{' '}
                <span className="text-marigold">{splitPlace(ride.end_address).name}</span>
              </>
            ) : (
              'Edit ride'
            )}
          </h1>
        </div>
        <div className="tape-strip" aria-hidden />
      </header>

      <main className="mx-auto w-full max-w-board flex-1 px-5 py-10 md:px-10">
        {load.state === 'loading' && (
          <div
            className="h-64 animate-pulse bg-chalk-deep motion-reduce:animate-none"
            aria-label="Loading your ride"
          />
        )}
        {load.state === 'missing' && (
          <div className="panel max-w-2xl p-8">
            <h2 className="letter text-letter-md text-enamel">This ride can&apos;t be edited</h2>
            <p className="mt-2 text-tar/75">
              Only the driver can edit a ride, and only before its day, while it is not cancelled.
            </p>
            <PaintedLink to="/profile" paint="enamel" className="mt-5">
              Your trips
            </PaintedLink>
          </div>
        )}
        {ride && <EditForm ride={ride} />}
      </main>
      <Footer />
    </div>
  );
}

function EditForm({ ride }: { ride: Ride }) {
  const navigate = useNavigate();
  const { booked, total } = seats(ride);
  const locked = booked > 0;
  const original = departureOf(ride.rideDate, ride.rideTime);

  const [departure, setDeparture] = useState(original);
  const [numSeats, setNumSeats] = useState(total);
  const [price, setPrice] = useState(ride.pricePerSeat);
  const [car, setCar] = useState(ride.car);
  const [note, setNote] = useState(ride.additionalInfo ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const earliest = earliestDeparture();
  const startOfDay = new Date(departure);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(departure);
  endOfDay.setHours(23, 45, 0, 0);
  const minSeats = Math.max(1, booked);
  const maxSeats = Math.max(MAX_SEATS, total);

  const onPick = (date: Date | null) => {
    if (!date) return;
    // A booked ride keeps its day; any new time keeps the publishing lead time.
    const next = locked
      ? new Date(
          original.getFullYear(),
          original.getMonth(),
          original.getDate(),
          date.getHours(),
          date.getMinutes(),
        )
      : date;
    setDeparture(next < earliest && next.getTime() !== original.getTime() ? earliest : next);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!car.trim()) return setError('Say which car you are driving.');
    setError('');
    setSaving(true);
    try {
      const result = await rideApi.update(ride._id, {
        rideDate: wallClockIso(departure),
        rideTime: clockText(departure),
        numSeats,
        pricePerSeat: price,
        car: car.trim(),
        additionalInfo: note.trim(),
      });
      if (result.scheduleChanged && result.seatsBooked > 0) {
        toast.info(
          `Saved. ${result.seatsBooked} ${result.seatsBooked === 1 ? 'passenger has' : 'passengers have'} booked. We have emailed them the new time.`,
        );
      } else {
        toast.success('Your ride is updated.');
      }
      navigate(`/ride-plan?ride=${ride._id}`);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="grid gap-6 lg:grid-cols-[auto_1fr]" noValidate>
      <section aria-labelledby="when-title" className="panel self-start p-3 sm:p-5">
        <h2 id="when-title" className="field-label">
          {locked ? 'Departure time' : 'Date and departure time'}
        </h2>
        <div className="react-datepicker--inline-row mt-3">
          <DatePicker
            selected={departure}
            onChange={onPick}
            minDate={locked ? original : new Date()}
            maxDate={locked ? original : undefined}
            minTime={sameDay(departure, new Date()) ? earliest : startOfDay}
            maxTime={endOfDay}
            showTimeSelect
            timeFormat="HH:mm"
            timeIntervals={15}
            inline
          />
        </div>
        {locked && (
          <p className="mt-4 flex max-w-xs items-start gap-2 text-sm text-tar/75">
            <FaLock aria-hidden className="mt-0.5 shrink-0" />
            The day is fixed: passengers booked for {dayLabel(ride.rideDate)}. You can still move
            the time.
          </p>
        )}
      </section>

      <div className="grid content-start gap-6">
        <p className="panel bg-marigold p-5">
          <span className="field-label block text-tar">Leaving</span>
          <span className="letter text-letter-md leading-tight">
            {dayLabel(wallClockIso(departure))}
            <span className="figures ml-3 text-enamel">
              {departure.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </span>
        </p>

        <section aria-labelledby="seats-title" className="panel p-5">
          <h2 id="seats-title" className="field-label">
            Seats to offer
          </h2>
          <p className="mb-4 text-sm text-tar/70">
            {locked
              ? `${booked} already booked, so at least ${booked}.`
              : 'Up to three: two in the back, one in front.'}
          </p>
          <Stepper
            label="seats"
            unit="seats"
            onDown={() => setNumSeats((n) => Math.max(minSeats, n - 1))}
            onUp={() => setNumSeats((n) => Math.min(maxSeats, n + 1))}
            downDisabled={numSeats <= minSeats}
            upDisabled={numSeats >= maxSeats}
          >
            {numSeats}
          </Stepper>
        </section>

        <section aria-labelledby="price-title" className="panel p-5">
          <h2 id="price-title" className="field-label">
            Price per seat
          </h2>
          {locked ? (
            <>
              <p className="figures letter mt-2 text-[4.5rem] leading-none text-enamel">₹{price}</p>
              <p className="mt-3 flex items-start gap-2 text-sm text-tar/75">
                <FaLock aria-hidden className="mt-0.5 shrink-0" />
                Fixed once someone has booked: they paid this price.
              </p>
            </>
          ) : (
            <div className="mt-4">
              <Stepper
                label="price per seat"
                onDown={() => setPrice((p) => Math.max(MIN_PRICE, p - PRICE_STEP))}
                onUp={() => setPrice((p) => p + PRICE_STEP)}
                downDisabled={price <= MIN_PRICE}
              >
                ₹{price}
              </Stepper>
            </div>
          )}
        </section>

        <label className="field-box panel block">
          <span className="field-label">Car</span>
          <input
            value={car}
            onChange={(e) => setCar(e.target.value)}
            maxLength={60}
            className="field-input"
            required
          />
        </label>

        <label className="field-box panel block">
          <span className="field-label">Anything passengers should know? (optional)</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={4}
            maxLength={300}
            placeholder="Where exactly you'll wait, luggage space, stops on the way…"
            className="field-input resize-y"
          />
        </label>

        {error && (
          <p role="alert" className="border-[3px] border-vermilion p-3 font-medium text-vermilion">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-5">
          <Button type="submit" paint="vermilion" size="md" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
          <Link to={`/ride-plan?ride=${ride._id}`} className="font-semibold text-enamel underline">
            Back to the ride plan
          </Link>
        </div>
      </div>
    </form>
  );
}
