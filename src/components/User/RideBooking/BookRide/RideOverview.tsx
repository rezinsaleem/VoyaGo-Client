import { useEffect } from 'react';
import { FaComments, FaLock } from 'react-icons/fa';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { errorMessage, rideApi } from '../../../../api';
import { Ride } from '../../../../interfaces/interface';
import { useAppSelector } from '../../../../service/redux/hooks';
import { avatarUrl } from '../../../../utils/avatar';
import { splitPlace } from '../../../../utils/place';
import { dayLabel } from '../../../../utils/rideDay';
import { arrivalTime, departureTime } from '../../../../utils/rideTime';
import RouteMap from '../../../maps/RouteMap';
import Button from '../../../ui/Button';
import Reveal from '../../../ui/Reveal';
import Status from '../../../ui/Status';
import { rideStatus } from '../../../ui/rideStatus';
import Footer from '../../Home/Footer';
import Navbar from '../../Home/Navbar';

const RAZORPAY_SRC = 'https://checkout.razorpay.com/v1/checkout.js';

function loadRazorpay(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement('script');
    script.src = RAZORPAY_SRC;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Could not load the payment window.'));
    document.body.appendChild(script);
  });
}

/** One stop on the timeline: time, place, and how far it is from where you searched. */
function Stop({
  time,
  address,
  away,
  last,
}: {
  time: string;
  address: string;
  away: number;
  last?: boolean;
}) {
  const place = splitPlace(address);
  return (
    <li className="relative grid grid-cols-[4.5rem_1fr] gap-4 pb-8 last:pb-0">
      <p className="figures text-2xl font-semibold">{time || '—'}</p>
      <div className="relative pl-6">
        <span
          aria-hidden
          className="absolute left-0 top-2 h-3.5 w-3.5 rotate-45 border-2 border-tar bg-marigold"
        />
        {!last && (
          <span
            aria-hidden
            className="absolute left-[5px] top-6 h-[calc(100%+0.5rem)] w-[3px] bg-enamel"
          />
        )}
        <p className="text-lg font-semibold">{place.name}</p>
        <p className="text-sm text-tar/70">{address}</p>
        <p className="mt-1 text-sm text-tar/70">{Math.round(away)} km from where you searched</p>
      </div>
    </li>
  );
}

const RideOverview = () => {
  const ride: Ride | undefined = useLocation().state?.rideDetails;
  const user = useAppSelector((state) => state.user);
  const navigate = useNavigate();

  useEffect(() => window.scrollTo(0, 0), []);

  // Opened directly or after a reload: there is no ride to show.
  if (!ride) return <Navigate to="/ride-home" replace />;

  const driver = ride.riderDetails;
  const seatsLeft = ride.numSeats - ride.passengers.length;
  const status = rideStatus(seatsLeft, ride.numSeats, ride.status === 'cancelled');
  const bookable = status === 'open' || status === 'filling';
  const isOwnRide = ride.riderId === user.userId;
  const from = splitPlace(ride.start_address).name;
  const to = splitPlace(ride.end_address).name;
  const day = dayLabel(ride.rideDate);

  const chatWithDriver = () => {
    if (!driver) return;
    const contact = { id: driver._id, name: driver.name, userImage: driver.userImage };
    navigate(`/inbox/${encodeURIComponent(JSON.stringify(contact))}`);
  };

  const payAndBook = async () => {
    try {
      await loadRazorpay();
      // The server prices the order from the ride itself.
      const { amount, id: order_id, currency, key } = await rideApi.createPaymentOrder(ride._id);
      const options: RazorpayOptions = {
        key,
        amount: amount.toString(),
        currency,
        name: 'VoyaGo',
        description: `Seat from ${from} to ${to}`,
        order_id,
        handler: async (response) => {
          try {
            // Only what Razorpay returned; the server verifies the signature and
            // looks up the amount, passenger and driver itself. Safe to retry.
            const result = await rideApi.confirmPayment(ride._id, {
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              signature: response.razorpay_signature,
            });
            if (result.message === 'success') {
              toast.success('Seat booked!');
              navigate('/');
            } else {
              // e.g. the last seat went meanwhile: the server refunds and says so.
              toast.error(result.message || 'Payment verification failed.');
            }
          } catch (error) {
            toast.error(
              errorMessage(error, 'Could not confirm the payment. Please contact support.'),
            );
          }
        },
        prefill: { name: user.user, email: user.email, contact: user.phoneNumber },
        theme: { color: '#1b2c6b' },
      };
      new window.Razorpay(options).open();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-chalk">
      <Navbar />
      <header className="bg-enamel text-chalk">
        <div className="mx-auto max-w-board px-5 pb-10 pt-10 md:px-10">
          <p className="text-lg text-chalk/85">{day}</p>
          <h1 className="letter brush-in mt-2 text-letter-lg md:text-[4.5rem] md:leading-[0.9]">
            {from} <span className="text-vermilion">→</span>{' '}
            <span className="text-marigold">{to}</span>
          </h1>
        </div>
        <div className="tape-strip" aria-hidden />
      </header>

      <main className="mx-auto grid w-full max-w-board flex-1 gap-10 px-5 py-10 md:grid-cols-[1fr_24rem] md:px-10">
        <div className="space-y-10">
          <section aria-labelledby="trip-title">
            <h2 id="trip-title" className="letter mb-5 text-letter-md text-enamel">
              The trip
            </h2>
            <ol className="panel p-6">
              <Stop
                time={departureTime(ride.rideTime)}
                address={ride.start_address}
                away={ride.startDistance}
              />
              <Stop
                time={arrivalTime(ride.rideTime, ride.duration)}
                address={ride.end_address}
                away={ride.endDistance}
                last
              />
            </ol>
          </section>

          <Reveal>
            <RouteMap from={ride.start_address} to={ride.end_address} routeName={ride.routeName} />
          </Reveal>

          <section aria-labelledby="details-title">
            <h2 id="details-title" className="letter mb-5 text-letter-md text-enamel">
              Details
            </h2>
            <dl className="panel grid grid-cols-2 divide-tar md:grid-cols-4 md:divide-x-[3px]">
              {[
                ['Car', ride.car],
                ['Distance', ride.distance],
                ['Duration', ride.duration],
                ['Seats left', `${Math.max(seatsLeft, 0)} of ${ride.numSeats}`],
              ].map(([k, v]) => (
                <div key={k} className="border-b-[3px] border-tar p-4 md:border-b-0">
                  <dt className="field-label">{k}</dt>
                  <dd className="figures mt-1 text-lg font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            {ride.additionalInfo?.trim() && (
              <p className="panel mt-4 p-4">
                <span className="field-label block">From the driver</span>
                {ride.additionalInfo}
              </p>
            )}
          </section>

          <section aria-labelledby="passengers-title">
            <h2 id="passengers-title" className="letter mb-5 text-letter-md text-enamel">
              Passengers
            </h2>
            {ride.passengers.length === 0 ? (
              <p className="text-tar/75">Nobody has booked yet. You could be the first.</p>
            ) : (
              <ul className="flex flex-wrap gap-3">
                {ride.passengers.map((p) => (
                  <li key={p.id} className="panel flex items-center gap-3 py-2 pl-2 pr-4">
                    <img
                      src={avatarUrl(p.image)}
                      alt=""
                      className="h-9 w-9 border-2 border-tar object-cover"
                    />
                    <span className="font-semibold">{p.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* The booking panel stays in view while you read the trip. */}
        <aside className="md:sticky md:top-28 md:self-start" aria-label="Book this ride">
          <div className="panel shadow-panel">
            <div className="flex items-start justify-between gap-4 border-b-[3px] border-tar p-6">
              <p className="figures letter text-[3.5rem] leading-none text-enamel">
                ₹{ride.pricePerSeat}
                <span className="ml-1 block font-sans text-base normal-case tracking-normal text-tar/65">
                  per seat
                </span>
              </p>
              <Status word={status} />
            </div>

            {driver && (
              <div className="flex items-center gap-4 border-b-[3px] border-tar p-6">
                <img
                  src={avatarUrl(driver.userImage)}
                  alt=""
                  className="h-14 w-14 border-[3px] border-tar object-cover"
                />
                <div className="min-w-0">
                  <p className="field-label">Your driver</p>
                  <p className="truncate text-lg font-semibold">{driver.name}</p>
                  <Status
                    word={
                      driver.isVerified === 'true'
                        ? 'verified'
                        : driver.isVerified === 'pending'
                          ? 'pending'
                          : 'unverified'
                    }
                    className="mt-1"
                  />
                </div>
              </div>
            )}

            <div className="space-y-3 p-6">
              {!isOwnRide && driver && (
                <Button paint="outline-tar" className="w-full" onClick={chatWithDriver}>
                  <FaComments aria-hidden className="-mt-1" /> Message the driver
                </Button>
              )}
              {isOwnRide ? (
                <p className="text-tar/75">
                  This is your ride. Passengers will see it in their search.
                </p>
              ) : (
                <Button
                  paint="vermilion"
                  size="md"
                  className="w-full"
                  disabled={!bookable}
                  onClick={payAndBook}
                >
                  {bookable
                    ? 'Pay & Book Now'
                    : status === 'full'
                      ? 'Ride is full'
                      : 'Ride cancelled'}
                </Button>
              )}
              <p className="flex items-start gap-2 pt-1 text-sm text-tar/70">
                <FaLock aria-hidden className="mt-1 shrink-0" />
                Paid through Razorpay. Your seat is confirmed only after VoyaGo verifies the payment
                on its server.
              </p>
            </div>
          </div>
        </aside>
      </main>
      {/* On phones the booking panel sits below the trip; keep price and booking in reach. */}
      {!isOwnRide && bookable && (
        <div className="sticky bottom-0 z-40 flex items-center justify-between gap-4 border-t-[3px] border-tar bg-chalk px-5 py-3 md:hidden">
          <p className="figures letter text-letter-md leading-none text-enamel">
            ₹{ride.pricePerSeat}
            <span className="ml-1 font-sans text-sm normal-case tracking-normal text-tar/65">
              /seat
            </span>
          </p>
          <Button paint="vermilion" onClick={payAndBook}>
            Book a seat
          </Button>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default RideOverview;
