import { useEffect, useState } from 'react';
import { FaPhoneAlt } from 'react-icons/fa';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { errorMessage, rideApi } from '../../../../api';
import { RidePlanState } from '../../../../interfaces/interface';
import { useAppSelector } from '../../../../service/redux/hooks';
import { avatarUrl } from '../../../../utils/avatar';
import { splitPlace } from '../../../../utils/place';
import { dayKey, dayLabel, todayKey } from '../../../../utils/rideDay';
import { arrivalTime, departureTime } from '../../../../utils/rideTime';
import RouteMap from '../../../maps/RouteMap';
import Button, { PaintedLink } from '../../../ui/Button';
import ConfirmDialog from '../../../ui/ConfirmDialog';
import Reveal from '../../../ui/Reveal';
import RouteStops, { Stop } from '../../../ui/RouteStops';
import Status from '../../../ui/Status';
import { seats, statusOf } from '../../../ui/rideStatus';
import Footer from '../../Home/Footer';
import Navbar from '../../Home/Navbar';

const RidePlan = () => {
  const [ride, setRide] = useState<RidePlanState | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [params] = useSearchParams();
  const latestPublished = useAppSelector((state) => state.rideDraft.publishedRideId);
  // A ride from your history (?ride=), else the one you just published.
  const rideId = params.get('ride') ?? latestPublished ?? '';
  const userId = useAppSelector((state) => state.user.userId);

  useEffect(() => {
    if (!rideId) {
      setLoading(false);
      return;
    }
    let ignore = false; // a newer ride or unmount wins
    rideApi
      .get(rideId)
      .then((data) => {
        if (ignore) return;
        // The plan is the driver's view; anyone else sees "no ride offer".
        if (data && data.riderId === userId) setRide(data);
        else if (!data) toast.error('No Ride Found');
      })
      .catch((error) => !ignore && toast.error(errorMessage(error)))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [rideId, userId]);

  const cancelRide = async () => {
    setConfirming(false);
    try {
      const data = await rideApi.cancel(rideId);
      if (data.message === 'success') {
        const { refunded = 0, refundsPending = 0 } = data;
        toast.success(
          refunded + refundsPending === 0
            ? 'Your ride has been cancelled.'
            : refundsPending === 0
              ? `Your ride has been cancelled. ${refunded} ${refunded === 1 ? 'passenger is' : 'passengers are'} refunded in full.`
              : `Your ride has been cancelled. Refunds are on their way to ${refunded + refundsPending} ${refunded + refundsPending === 1 ? 'passenger' : 'passengers'}.`,
        );
        setRide((r) => (r ? { ...r, status: 'cancelled' } : r));
      } else {
        toast.error(data.message || 'Failed to cancel the ride.');
      }
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const cancelled = ride?.status === 'cancelled';
  // A ride whose day has passed is history: nothing left to cancel.
  const departed = ride ? dayKey(ride.rideDate) < todayKey() : false;

  return (
    <div className="flex min-h-screen flex-col bg-chalk">
      <Navbar />
      <header className="bg-enamel text-chalk">
        <div className="mx-auto max-w-board px-5 pb-10 pt-10 md:px-10">
          <p className="text-lg text-chalk/85">
            {ride ? dayLabel(ride.rideDate) : 'Your ride offer'}
          </p>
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
              'Ride plan'
            )}
          </h1>
        </div>
        <div className="tape-strip" aria-hidden />
      </header>

      <main className="mx-auto w-full max-w-board flex-1 px-5 py-10 md:px-10">
        {loading ? (
          <div
            className="h-64 animate-pulse bg-chalk-deep motion-reduce:animate-none"
            aria-label="Loading your ride"
          />
        ) : !ride ? (
          <div className="panel max-w-2xl p-8">
            <h2 className="letter text-letter-md text-enamel">No ride offer yet</h2>
            <p className="mt-2 text-tar/75">Rides you publish appear here, with who has booked.</p>
            <PaintedLink to="/ride-pickup" paint="vermilion" className="mt-5">
              Publish a ride
            </PaintedLink>
          </div>
        ) : (
          <div className="grid gap-10 md:grid-cols-[1fr_22rem]">
            <div className="space-y-10">
              {cancelled && (
                <p
                  role="status"
                  className="panel flex items-center gap-3 bg-chalk-deep p-4 font-semibold"
                >
                  <Status word="cancelled" /> This ride is cancelled. Passengers can no longer book
                  it.
                </p>
              )}
              <RouteStops>
                <Stop time={departureTime(ride.rideTime)} address={ride.start_address} />
                <Stop
                  time={arrivalTime(ride.rideTime, ride.duration)}
                  address={ride.end_address}
                  last
                />
              </RouteStops>
              {!cancelled && (
                <Reveal>
                  <RouteMap
                    from={ride.start_address}
                    to={ride.end_address}
                    routeName={ride.routeName}
                  />
                </Reveal>
              )}

              <section aria-labelledby="passengers-title">
                <h2 id="passengers-title" className="letter mb-5 text-letter-md text-enamel">
                  Who's coming
                </h2>
                {ride.passengers.length === 0 ? (
                  <p className="text-tar/75">
                    No bookings yet. Passengers who book will show up here with their phone number.
                  </p>
                ) : (
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {ride.passengers.map((p) => (
                      <li key={p.id} className="panel flex items-center gap-3 p-3">
                        <img
                          src={avatarUrl(p.image)}
                          alt=""
                          className="h-11 w-11 border-2 border-tar object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{p.name}</p>
                          {p.phoneNumber && (
                            <a
                              href={`tel:${p.phoneNumber}`}
                              className="figures inline-flex items-center gap-2 text-sm text-enamel underline"
                            >
                              <FaPhoneAlt aria-hidden className="text-xs" /> {p.phoneNumber}
                            </a>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <aside aria-label="Ride summary" className="md:sticky md:top-28 md:self-start">
              <div className="panel">
                <div className="flex items-start justify-between gap-4 border-b-[3px] border-tar p-5">
                  <p className="figures letter text-[3rem] leading-none text-enamel">
                    ₹{ride.pricePerSeat}
                    <span className="block font-sans text-base normal-case tracking-normal text-tar/70">
                      per seat
                    </span>
                  </p>
                  <Status word={statusOf(ride)} />
                </div>
                <dl className="divide-y-[3px] divide-tar">
                  {[
                    ['Booked', `${seats(ride).booked} of ${seats(ride).total} seats`],
                    ['Car', ride.car],
                    ['Distance', ride.distance],
                    ['Duration', ride.duration],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 px-5 py-3">
                      <dt className="field-label pt-0.5">{k}</dt>
                      <dd className="figures text-right font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
                {ride.additionalInfo?.trim() && (
                  <p className="border-t-[3px] border-tar px-5 py-4 text-tar/80">
                    <span className="field-label block">Your note</span>
                    {ride.additionalInfo}
                  </p>
                )}
                {!cancelled && !departed && (
                  <div className="space-y-3 border-t-[3px] border-tar p-5">
                    <PaintedLink
                      to={`/ride-edit?ride=${rideId}`}
                      paint="enamel"
                      className="w-full justify-center"
                    >
                      Edit this ride
                    </PaintedLink>
                    <Button
                      paint="outline-tar"
                      className="w-full"
                      onClick={() => setConfirming(true)}
                    >
                      Cancel this ride
                    </Button>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </main>
      <Footer />

      <ConfirmDialog
        open={confirming}
        title="Cancel this ride?"
        confirmLabel="Yes, cancel it"
        onConfirm={cancelRide}
        onClose={() => setConfirming(false)}
      >
        {ride && ride.passengers.length > 0
          ? `${ride.passengers.length} ${ride.passengers.length === 1 ? 'person has' : 'people have'} booked. They are refunded in full and told by email. Message them too, so they can make other plans.`
          : 'Nobody has booked yet. The ride disappears from search.'}
      </ConfirmDialog>
    </div>
  );
};

export default RidePlan;
