import { useCallback, useEffect, useState } from 'react';
import { FaArrowRight } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { errorMessage, rideApi } from '../../../api';
import type { UserRide } from '../../../api';
import { splitPlace } from '../../../utils/place';
import { dayLabel, todayKey } from '../../../utils/rideDay';
import { departureTime } from '../../../utils/rideTime';
import { cancellationTerms } from '../../../utils/cancellation';
import { PaintedLink } from '../../ui/Button';
import ConfirmDialog from '../../ui/ConfirmDialog';
import Status from '../../ui/Status';
import { rideStatus } from '../../ui/rideStatus';
import { splitTrips } from './splitTrips';

type Load =
  | { state: 'loading' }
  | { state: 'error'; message: string }
  | { state: 'ready'; rides: UserRide[] };

/** Rides you drive and rides you booked: what is coming up, then what has been. */
export default function Trips() {
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [cancelling, setCancelling] = useState<UserRide | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setLoad({ state: 'ready', rides: await rideApi.mine() });
    } catch (error) {
      setLoad({ state: 'error', message: errorMessage(error) });
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const cancelBooking = async () => {
    if (!cancelling) return;
    setBusy(true);
    try {
      const result = await rideApi.cancelBooking(cancelling._id);
      const rupees = Math.round((result.refundAmount ?? 0) / 100);
      toast.success(
        result.refundable
          ? `Booking cancelled. ₹${rupees} is on its way back to you.`
          : 'Booking cancelled. Your seat is back on sale.',
      );
      await refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
      setCancelling(null);
    }
  };

  if (load.state === 'loading') {
    return (
      <div role="status" className="max-w-md">
        <div className="h-3 overflow-hidden border-2 border-tar bg-chalk">
          <div className="loading-tape h-full w-[200%]" />
        </div>
        <p className="letter mt-3 text-letter-xs text-tar/70">Loading your trips</p>
      </div>
    );
  }

  if (load.state === 'error') {
    return (
      <div role="alert" className="panel max-w-2xl p-6">
        <h2 className="letter text-letter-md text-enamel">Trips didn&apos;t load</h2>
        <p className="mt-2 text-tar/75">{load.message}</p>
      </div>
    );
  }

  const { upcoming, past } = splitTrips(load.rides, todayKey());

  if (upcoming.length === 0 && past.length === 0) {
    return (
      <div className="panel max-w-2xl p-8">
        <h2 className="letter text-letter-md text-enamel">No trips yet</h2>
        <p className="mt-2 text-tar/75">
          Rides you book and rides you publish are listed here, with who is coming.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <PaintedLink to="/ride-home" paint="vermilion">
            Find a ride
          </PaintedLink>
          <PaintedLink to="/publish-ride" paint="outline-tar">
            Publish a ride
          </PaintedLink>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <TripList
        id="upcoming"
        title="Coming up"
        rides={upcoming}
        empty="Nothing booked or published ahead."
        onCancel={setCancelling}
      />
      {past.length > 0 && <TripList id="past" title="Earlier" rides={past} />}
      <CancelBookingDialog
        ride={cancelling}
        busy={busy}
        onConfirm={cancelBooking}
        onClose={() => setCancelling(null)}
      />
    </div>
  );
}

function TripList({
  id,
  title,
  rides,
  empty,
  onCancel,
}: {
  id: string;
  title: string;
  rides: UserRide[];
  empty?: string;
  onCancel?: (ride: UserRide) => void;
}) {
  return (
    <section aria-labelledby={`trips-${id}`}>
      <h2 id={`trips-${id}`} className="letter mb-4 text-letter-md text-enamel">
        {title}
      </h2>
      {rides.length === 0 ? (
        <p className="text-tar/75">{empty}</p>
      ) : (
        <ul className="panel divide-y-[3px] divide-tar">
          {rides.map((ride) => (
            <TripRow key={ride._id} ride={ride} past={id === 'past'} onCancel={onCancel} />
          ))}
        </ul>
      )}
    </section>
  );
}

function TripRow({
  ride,
  past,
  onCancel,
}: {
  ride: UserRide;
  past: boolean;
  onCancel?: (ride: UserRide) => void;
}) {
  const from = splitPlace(ride.start_address).name;
  const to = splitPlace(ride.end_address).name;
  const total = ride.seatsLeft + ride.seatsBooked;
  const cancelled = ride.status === 'cancelled' || !!ride.bookingCancelled;
  const driving = ride.role === 'driver';
  // A passenger can give up a booked seat on a ride that is still on.
  const canCancel = !driving && !past && !cancelled && !!onCancel;
  // Past rides only call out a cancellation; their seats no longer matter.
  const word = cancelled ? 'cancelled' : past ? null : rideStatus(ride.seatsLeft, total);

  const refund =
    ride.refundStatus === 'refunded'
      ? ' · Refunded in full'
      : ride.refundStatus
        ? ' · Refund on its way'
        : ride.bookingCancelled
          ? ' · No refund'
          : '';
  const seatsText = `${ride.mySeats} ${ride.mySeats === 1 ? 'seat' : 'seats'}`;
  const who = driving
    ? `You drive · ${ride.seatsBooked} of ${total} seats booked`
    : `${ride.bookingCancelled ? `You cancelled ${seatsText}` : `You booked ${seatsText}`}${
        ride.driver ? ` · with ${ride.driver.name}` : ''
      }${refund}`;

  return (
    <li className="grid gap-x-6 gap-y-2 p-5 sm:grid-cols-[9.5rem_1fr_auto] sm:items-center">
      <p className="figures">
        <span className="block text-sm text-tar/75">{dayLabel(ride.rideDate, 'short')}</span>
        <span className="text-lg font-semibold">{departureTime(ride.rideTime)}</span>
      </p>
      <div className="min-w-0">
        <p className="text-lg font-semibold">
          {from}{' '}
          <span aria-hidden className="text-vermilion">
            →
          </span>
          <span className="sr-only">to</span> {to}
        </p>
        <p className="text-tar/75">{who}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:justify-end">
        {word && <Status word={word} />}
        <span className="figures font-semibold">₹{ride.pricePerSeat}/seat</span>
        {driving ? (
          <Link
            to={`/ride-plan?ride=${ride._id}`}
            className="inline-flex items-center gap-2 font-semibold text-enamel underline"
          >
            Ride plan <FaArrowRight aria-hidden className="text-sm" />
          </Link>
        ) : (
          ride.driver &&
          !past &&
          !ride.bookingCancelled && (
            <Link
              to={`/inbox/${encodeURIComponent(
                JSON.stringify({
                  id: ride.driver._id,
                  name: ride.driver.name,
                  userImage: ride.driver.userImage,
                }),
              )}`}
              className="inline-flex items-center gap-2 font-semibold text-enamel underline"
            >
              Message {ride.driver.name.split(' ')[0]}{' '}
              <FaArrowRight aria-hidden className="text-sm" />
            </Link>
          )
        )}
        {canCancel && (
          <button
            type="button"
            onClick={() => onCancel(ride)}
            className="font-semibold text-vermilion-deep underline"
          >
            Cancel booking
          </button>
        )}
      </div>
    </li>
  );
}

/** Says before the passenger commits whether cancelling gets their money back. */
function CancelBookingDialog({
  ride,
  busy,
  onConfirm,
  onClose,
}: {
  ride: UserRide | null;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const terms = ride ? cancellationTerms(ride.rideDate, ride.rideTime) : null;
  const amount = ride ? ride.pricePerSeat * ride.mySeats : 0;
  const until = terms?.refundableUntil?.toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  });
  return (
    <ConfirmDialog
      open={!!ride}
      title="Cancel your booking?"
      confirmLabel={busy ? 'Cancelling…' : 'Yes, cancel it'}
      cancelLabel="Keep my seat"
      confirmDisabled={busy}
      onConfirm={onConfirm}
      onClose={onClose}
    >
      {terms?.refundable
        ? `You get ₹${amount} back in full, to the card or account you paid with. Free cancellation ends ${until}.`
        : "It's less than 24 hours before departure, so there is no refund. Your seat goes back on sale."}
    </ConfirmDialog>
  );
}
