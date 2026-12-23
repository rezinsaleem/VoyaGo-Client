import { useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { errorMessage, rideApi } from '../../../../api';
import { useAppDispatch, useAppSelector } from '../../../../service/redux/hooks';
import { buildRideInput, ridePublished } from '../../../../service/redux/slices/rideDraftSlice';
import { carMakesAndModels } from '../../../../utils/Cars';
import { splitPlace } from '../../../../utils/place';
import { dayLabel } from '../../../../utils/rideDay';
import { departureTime } from '../../../../utils/rideTime';
import Button from '../../../ui/Button';
import WizardBoard from '../../../ui/WizardBoard';

const MAKES = Object.keys(carMakesAndModels) as (keyof typeof carMakesAndModels)[];

const RideVehicle = () => {
  const [car, setCar] = useState('');
  const [listOpen, setListOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [make, setMake] = useState<keyof typeof carMakesAndModels | null>(null);
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [publishing, setPublishing] = useState(false);
  const navigate = useNavigate();
  const draft = useAppSelector((state) => state.rideDraft);
  const dispatch = useAppDispatch();
  const listId = useId();

  const matches = car.trim()
    ? MAKES.filter((m) => m.toLowerCase().includes(car.trim().toLowerCase())).slice(0, 8)
    : [];
  const showList = listOpen && matches.length > 0 && !make;

  const chooseMake = (m: keyof typeof carMakesAndModels) => {
    setMake(m);
    setCar(m);
    setListOpen(false);
  };

  const chooseModel = (model: string) => {
    setCar(`${make}, ${model}`);
    setMake(null);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showList) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % matches.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + matches.length) % matches.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      chooseMake(matches[active]);
    } else if (e.key === 'Escape') {
      setListOpen(false);
    }
  };

  const handlePublish = async () => {
    // Every earlier step must be complete (e.g. not a stale tab after publishing).
    const rideInput = buildRideInput(draft, {
      car: car.trim(),
      additionalInfo: additionalInfo.trim(),
    });
    if (!rideInput) {
      toast.error('Some ride details are missing. Please start again.');
      navigate('/publish-ride');
      return;
    }
    setPublishing(true);
    try {
      const data = await rideApi.publish(rideInput);
      if (data.message === 'Success' && data.rideId) {
        toast.success('Ride published');
        dispatch(ridePublished(data.rideId));
        navigate('/ride-complete');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPublishing(false);
    }
  };

  const { route, schedule } = draft;

  return (
    <WizardBoard step={4} title="Last thing: your car">
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <div className="relative">
            <label className="field-box panel block">
              <span className="field-label">Car</span>
              <input
                type="text"
                role="combobox"
                aria-expanded={showList}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={showList ? `${listId}-${active}` : undefined}
                value={car}
                onChange={(e) => {
                  setCar(e.target.value);
                  setMake(null);
                  setListOpen(true);
                  setActive(0);
                }}
                onKeyDown={onKeyDown}
                onBlur={() => setTimeout(() => setListOpen(false), 120)}
                placeholder="Add your car"
                className="field-input"
                autoComplete="off"
              />
            </label>
            {showList && (
              <ul
                id={listId}
                role="listbox"
                aria-label="Car makes"
                className="absolute inset-x-0 top-full z-20 -mt-[3px] max-h-64 overflow-y-auto border-[3px] border-tar bg-chalk shadow-lift"
              >
                {matches.map((m, i) => (
                  <li
                    key={m}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => chooseMake(m)}
                    className={`cursor-pointer px-4 py-3 font-semibold ${i === active ? 'bg-marigold' : 'hover:bg-chalk-deep'}`}
                  >
                    {m}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {make && (
            <fieldset>
              <legend className="field-label mb-3">Which {make}?</legend>
              <div className="flex flex-wrap gap-2">
                {carMakesAndModels[make].map((model) => (
                  <button
                    key={model}
                    type="button"
                    onClick={() => chooseModel(model)}
                    className="letter border-[3px] border-tar px-3 pb-1 pt-1.5 text-letter-xs transition-colors hover:bg-marigold"
                  >
                    {model}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <label className="field-box panel block">
            <span className="field-label">Anything passengers should know? (optional)</span>
            <textarea
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              rows={4}
              maxLength={300}
              placeholder="Where exactly you'll wait, luggage space, stops on the way…"
              className="field-input resize-y"
            />
          </label>
        </div>

        {/* What is about to go up. */}
        <aside aria-label="Your ride" className="panel self-start">
          <div className="tape-strip" aria-hidden />
          <dl className="divide-y-[3px] divide-tar">
            <div className="p-4">
              <dt className="field-label">Route</dt>
              <dd className="text-lg font-semibold">
                {route
                  ? `${splitPlace(route.start_address).name} → ${splitPlace(route.end_address).name}`
                  : '—'}
              </dd>
            </div>
            <div className="p-4">
              <dt className="field-label">Leaving</dt>
              <dd className="figures text-lg font-semibold">
                {schedule
                  ? `${dayLabel(schedule.rideDate, 'short')}, ${departureTime(schedule.rideTime)}`
                  : '—'}
              </dd>
            </div>
            <div className="grid grid-cols-2 divide-x-[3px] divide-tar">
              <div className="p-4">
                <dt className="field-label">Seats</dt>
                <dd className="figures text-lg font-semibold">{schedule?.numSeats ?? '—'}</dd>
              </div>
              <div className="p-4">
                <dt className="field-label">Per seat</dt>
                <dd className="figures text-lg font-semibold">
                  {schedule ? `₹${schedule.pricePerSeat}` : '—'}
                </dd>
              </div>
            </div>
          </dl>
          <div className="border-t-[3px] border-tar p-4">
            <Button
              paint="vermilion"
              size="md"
              className="w-full"
              onClick={handlePublish}
              disabled={!car.trim() || publishing}
            >
              {publishing ? 'Publishing…' : 'Publish the Ride'}
            </Button>
          </div>
        </aside>
      </div>
    </WizardBoard>
  );
};

export default RideVehicle;
