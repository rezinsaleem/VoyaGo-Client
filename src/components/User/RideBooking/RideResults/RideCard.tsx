import { useNavigate } from 'react-router-dom';
import { Ride } from '../../../../interfaces/interface';
import { avatarUrl } from '../../../../utils/avatar';
import { splitPlace } from '../../../../utils/place';
import { arrivalTime, departureTime } from '../../../../utils/rideTime';
import Status from '../../../ui/Status';
import { rideStatus } from '../../../ui/rideStatus';

/** One ride in the results, painted as a ticket: times and places, price, the driver. */
const RideCard: React.FC<{ ride: Ride }> = ({ ride }) => {
  const navigate = useNavigate();
  const seatsLeft = ride.numSeats - ride.passengers.length;
  const status = rideStatus(seatsLeft, ride.numSeats, ride.status === 'cancelled');
  const bookable = status === 'open' || status === 'filling';
  const from = splitPlace(ride.start_address);
  const to = splitPlace(ride.end_address);
  const driver = ride.riderDetails;
  const verified = driver?.isVerified === 'true';

  return (
    <article
      className={`panel group relative grid transition-[transform,box-shadow] duration-300 ease-brush md:grid-cols-[1fr_auto] ${
        bookable ? 'hover:-translate-y-0.5 hover:shadow-lift' : 'opacity-70'
      }`}
    >
      <div className="grid grid-cols-[auto_auto_1fr] grid-rows-[auto_1fr_auto] gap-x-4 gap-y-1 p-5">
        <p className="figures text-2xl font-semibold">{departureTime(ride.rideTime)}</p>
        {/* The road between the two stops: a diamond at each end. */}
        <span aria-hidden className="row-span-3 flex flex-col items-center py-2.5">
          <span className="h-3 w-3 shrink-0 rotate-45 border-2 border-tar bg-marigold" />
          <span className="w-[3px] flex-1 bg-enamel" />
          <span className="h-3 w-3 shrink-0 rotate-45 border-2 border-tar bg-marigold" />
        </span>
        <p className="self-center">
          <span className="text-lg font-semibold">{from.name}</span>{' '}
          <span className="text-sm text-tar/65">{from.area}</span>
        </p>
        <p className="letter py-1 text-letter-xs text-tar/60">{ride.duration}</p>
        <span />
        <p className="figures text-2xl font-semibold">
          {arrivalTime(ride.rideTime, ride.duration) || '—'}
        </p>
        <p className="self-center">
          <span className="text-lg font-semibold">{to.name}</span>{' '}
          <span className="text-sm text-tar/65">{to.area}</span>
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 border-t-[3px] border-tar p-5 md:flex-col md:items-end md:justify-center md:border-l-[3px] md:border-t-0">
        <p className="figures letter text-[2.75rem] leading-none text-enamel">
          ₹{ride.pricePerSeat}
          <span className="ml-1 font-sans text-sm normal-case tracking-normal text-tar/60">
            /seat
          </span>
        </p>
        <div className="text-right">
          <Status word={status} />
          {bookable && (
            <p className="mt-1 text-sm text-tar/70">
              {seatsLeft} {seatsLeft === 1 ? 'seat' : 'seats'} left
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t-[3px] border-tar bg-chalk-deep px-5 py-3 text-sm md:col-span-2">
        <span className="flex items-center gap-2">
          <img
            src={avatarUrl(driver?.userImage)}
            alt=""
            className="h-8 w-8 border-2 border-tar object-cover"
          />
          <span className="font-semibold">{driver?.name ?? 'Driver'}</span>
        </span>
        <Status
          word={verified ? 'verified' : driver?.isVerified === 'pending' ? 'pending' : 'unverified'}
        />
        <span className="text-tar/70">
          Picks up {Math.round(ride.startDistance)} km from your start · drops{' '}
          {Math.round(ride.endDistance)} km from your destination
        </span>
      </div>

      {bookable && (
        <button
          type="button"
          onClick={() => navigate('/ride-overview', { state: { rideDetails: ride } })}
          className="absolute inset-0 focus-visible:outline-offset-[3px]"
          aria-label={`Ride from ${from.name} at ${departureTime(ride.rideTime)} to ${to.name}, ₹${ride.pricePerSeat} a seat, driven by ${driver?.name ?? 'driver'}`}
        />
      )}
    </article>
  );
};

export default RideCard;
