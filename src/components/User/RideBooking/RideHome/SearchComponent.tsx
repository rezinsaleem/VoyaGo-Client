import { useRef, useState, type FormEvent } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAppSelector } from '../../../../service/redux/hooks';
import PlacesAutocomplete from '../../../maps/PlacesAutocomplete';
import type { SelectedPlace } from '../../../maps/placeSearch';

export interface SearchData {
  start_lat?: number;
  start_lng?: number;
  start_address?: string;
  end_lat?: number;
  end_lng?: number;
  end_address?: string;
  date?: string;
}

/**
 * The search, painted as one row of tailboard panels: From, To, Date and the
 * vermilion Find a ride panel. Signed-out visitors sign in first and then land
 * on their results.
 */
const SearchComponent: React.FC = () => {
  const [searchData, setSearchData] = useState<SearchData>({});
  const loggedIn = useAppSelector((state) => state.user.loggedIn);
  const navigate = useNavigate();
  const goingToRef = useRef<HTMLInputElement>(null);
  const datePickerRef = useRef<HTMLInputElement>(null);

  const setStart = (place?: SelectedPlace) =>
    setSearchData((prev) => ({
      ...prev,
      start_lat: place?.lat,
      start_lng: place?.lng,
      start_address: place?.address,
    }));

  const setEnd = (place?: SelectedPlace) =>
    setSearchData((prev) => ({
      ...prev,
      end_lat: place?.lat,
      end_lng: place?.lng,
      end_address: place?.address,
    }));

  const updateDate = (date: Date | null) => {
    if (!date) return;
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString();
    setSearchData((prev) => ({ ...prev, date: local }));
  };

  const missing =
    searchData.start_lat == null
      ? 'Choose where you are leaving from.'
      : searchData.end_lat == null
        ? 'Choose where you are going.'
        : !searchData.date
          ? 'Pick the day you travel.'
          : null;

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    if (missing) {
      toast.error(missing);
      return;
    }
    const results = { pathname: '/ride-results', state: { searchData } };
    if (loggedIn) {
      navigate(results.pathname, { state: results.state });
    } else {
      toast.info('Sign in to see the drivers on this route.');
      navigate('/signin', { state: { next: results } });
    }
  };

  return (
    <form
      onSubmit={handleSearch}
      aria-label="Find a ride"
      className="grid border-[3px] border-tar bg-tar md:grid-cols-[1.25fr_1.25fr_0.85fr_auto]"
    >
      <div className="field-box border-0 border-b-[3px] border-tar md:border-b-0 md:border-r-[3px]">
        <span className="field-label" aria-hidden>
          From
        </span>
        <PlacesAutocomplete
          label="Leaving from"
          placeholder="Town or city"
          className="field-input text-2xl font-semibold"
          onSelect={(place) => {
            setStart(place);
            goingToRef.current?.focus();
          }}
          onClear={() => setStart(undefined)}
        />
      </div>
      <div className="field-box border-0 border-b-[3px] border-tar md:border-b-0 md:border-r-[3px]">
        <span className="field-label" aria-hidden>
          To
        </span>
        <PlacesAutocomplete
          ref={goingToRef}
          label="Going to"
          placeholder="Town or city"
          className="field-input text-2xl font-semibold"
          onSelect={(place) => {
            setEnd(place);
            datePickerRef.current?.focus();
          }}
          onClear={() => setEnd(undefined)}
        />
      </div>
      <div className="field-box border-0 border-b-[3px] border-tar md:border-b-0">
        <span className="field-label" aria-hidden>
          Date
        </span>
        <DatePicker
          selected={searchData.date ? new Date(searchData.date) : null}
          onChange={updateDate}
          placeholderText="Pick a day"
          dateFormat="EEE d MMM"
          minDate={new Date()}
          customInput={
            <input
              ref={datePickerRef}
              aria-label="Date of travel"
              className="field-input text-2xl font-semibold"
            />
          }
        />
      </div>
      <button
        type="submit"
        className="letter bg-vermilion px-8 pb-3 pt-4 text-[2.25rem] leading-none tracking-wide text-chalk transition-colors duration-200 ease-brush hover:bg-vermilion-deep focus-visible:outline-offset-[-6px]"
      >
        Find a ride
      </button>
    </form>
  );
};

export default SearchComponent;
