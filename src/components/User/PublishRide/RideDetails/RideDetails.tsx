import { useEffect, useMemo, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../../service/redux/hooks';
import {
  scheduleChosen,
  suggestedSeatPrice,
} from '../../../../service/redux/slices/rideDraftSlice';
import { splitPlace } from '../../../../utils/place';
import { dayLabel } from '../../../../utils/rideDay';
import Button from '../../../ui/Button';
import WizardBoard from '../../../ui/WizardBoard';
import Stepper from './Stepper';
import {
  MAX_SEATS,
  MIN_PRICE,
  PRICE_STEP,
  clockText,
  earliestDeparture,
  sameDay,
  wallClockIso,
} from './schedule';

const RideDetails = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const route = useAppSelector((state) => state.rideDraft.route);
  const suggested = useMemo(() => {
    const price = route ? suggestedSeatPrice(route.distance) : null;
    return price ? Math.max(price, MIN_PRICE) : null;
  }, [route]);

  const [departure, setDeparture] = useState<Date>(() => earliestDeparture());
  const [numSeats, setNumSeats] = useState(2);
  const [seatPrice, setSeatPrice] = useState(suggested ?? 500);

  useEffect(() => {
    if (!route) navigate('/publish-ride');
  }, [route, navigate]);

  useEffect(() => {
    if (suggested) setSeatPrice(suggested);
  }, [suggested]);

  const earliest = earliestDeparture();
  const endOfDay = new Date();
  endOfDay.setHours(23, 45, 0, 0);
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const handleDateChange = (date: Date | null) => {
    if (!date) return;
    // Never earlier than the lead time, even if a past slot is clicked.
    setDeparture(date < earliest ? earliest : date);
  };

  const handleContinue = () => {
    dispatch(
      scheduleChosen({
        rideDate: wallClockIso(departure),
        rideTime: clockText(departure),
        pricePerSeat: seatPrice,
        numSeats,
      }),
    );
    navigate('/ride-vehicle');
  };

  const from = splitPlace(route?.start_address).name;
  const to = splitPlace(route?.end_address).name;

  return (
    <WizardBoard
      step={3}
      title="When do you leave?"
      intro={route ? `${from} to ${to} · ${route.distance}, about ${route.duration}.` : undefined}
    >
      <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
        <section aria-labelledby="when-title" className="panel self-start p-3 sm:p-5">
          <h2 id="when-title" className="field-label">
            Date and departure time
          </h2>
          <div className="react-datepicker--inline-row mt-3">
            <DatePicker
              selected={departure}
              onChange={handleDateChange}
              minDate={new Date()}
              minTime={sameDay(departure, new Date()) ? earliest : startOfDay}
              maxTime={endOfDay}
              showTimeSelect
              timeFormat="HH:mm"
              timeIntervals={15}
              inline
            />
          </div>
          <p className="mt-4 text-sm text-tar/70">
            Rides go up at least three hours before they leave.
          </p>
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
            <p className="mb-4 text-sm text-tar/70">Up to three: two in the back, one in front.</p>
            <Stepper
              label="seats"
              unit="seats"
              onDown={() => setNumSeats((n) => Math.max(1, n - 1))}
              onUp={() => setNumSeats((n) => Math.min(MAX_SEATS, n + 1))}
              downDisabled={numSeats <= 1}
              upDisabled={numSeats >= MAX_SEATS}
            >
              {numSeats}
            </Stepper>
          </section>

          <section aria-labelledby="price-title" className="panel p-5">
            <h2 id="price-title" className="field-label">
              Price per seat
            </h2>
            <p className="mb-4 text-sm text-tar/70">
              {suggested
                ? `We suggest ₹${suggested} for ${route?.distance}: enough to share fuel and tolls, low enough to fill the car.`
                : 'Set what each passenger pays.'}
            </p>
            <Stepper
              label="price per seat"
              onDown={() => setSeatPrice((p) => Math.max(MIN_PRICE, p - PRICE_STEP))}
              onUp={() => setSeatPrice((p) => p + PRICE_STEP)}
              downDisabled={seatPrice <= MIN_PRICE}
            >
              ₹{seatPrice}
            </Stepper>
            {suggested && seatPrice !== suggested && (
              <button
                type="button"
                className="mt-3 text-sm font-semibold text-enamel underline"
                onClick={() => setSeatPrice(suggested)}
              >
                Use the suggested ₹{suggested}
              </button>
            )}
          </section>

          <Button paint="vermilion" size="md" onClick={handleContinue}>
            continue
          </Button>
        </div>
      </div>
    </WizardBoard>
  );
};

export default RideDetails;
