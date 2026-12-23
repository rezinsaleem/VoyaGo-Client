import { useRef, useState } from 'react';
import { FaLocationArrow, FaCalendarAlt } from 'react-icons/fa';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import PlacesAutocomplete from '../../../maps/PlacesAutocomplete';
import type { SelectedPlace } from '../../../maps/placeSearch';

interface SearchData {
  start_lat?: number;
  start_lng?: number;
  start_address?: string;
  end_lat?: number;
  end_lng?: number;
  end_address?: string;
  date?: string;
}

const SearchComponent: React.FC = () => {
  const [searchData, setSearchData] = useState<SearchData>({});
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
    if (date) {
      const localDateString = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000,
      ).toISOString();
      setSearchData((prev) => ({
        ...prev,
        date: localDateString,
      }));
    }
  };

  const isSubmitDisabled =
    searchData.start_lat == null || searchData.end_lat == null || !searchData.date;

  const handleSearch = async () => {
    if (isSubmitDisabled) {
      toast.error('Please fill in all required fields');
      return;
    }
    navigate('/ride-results', { state: { searchData } });
  };

  return (
    <div className="bg-white/80 backdrop-blur-lg border border-gray-200 shadow-lg rounded-lg flex items-center p-4 max-w-4xl absolute -bottom-[40px] ml-36">
      {/* Leaving From */}
      <div className="relative flex-1 p-2">
        <FaLocationArrow
          aria-hidden
          className="absolute left-3 top-1/2 z-10 -translate-y-1/2 transform text-gray-400"
        />
        <PlacesAutocomplete
          label="Leaving from"
          className="w-full pl-10 bg-transparent text-gray-600 font-semibold outline-none"
          onSelect={(place) => {
            setStart(place);
            goingToRef.current?.focus();
          }}
          onClear={() => setStart(undefined)}
        />
      </div>

      {/* Going To */}
      <div className="relative flex-1 p-2">
        <FaLocationArrow
          aria-hidden
          className="absolute left-3 top-1/2 z-10 -translate-y-1/2 transform text-gray-400"
        />
        <PlacesAutocomplete
          ref={goingToRef}
          label="Going to"
          className="w-full pl-10 bg-transparent text-gray-600 font-semibold outline-none"
          onSelect={(place) => {
            setEnd(place);
            datePickerRef.current?.focus();
          }}
          onClear={() => setEnd(undefined)}
        />
      </div>

      {/* Date Picker */}
      <div className="relative flex-1 p-2">
        <FaCalendarAlt
          aria-hidden
          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
        />
        <DatePicker
          selected={searchData.date ? new Date(searchData.date) : null}
          onChange={(date) => updateDate(date)}
          className="w-full pl-10 bg-transparent text-gray-600 font-semibold outline-none"
          placeholderText="Select Date"
          dateFormat="dd/MM/yyyy"
          minDate={new Date()}
          customInput={
            <input
              ref={datePickerRef}
              aria-label="Date of travel"
              className="w-full pl-10 bg-transparent text-gray-600 font-semibold outline-none"
            />
          }
        />
      </div>

      {/* Search Button */}
      <button
        className={`px-8 py-2 rounded-lg ${
          isSubmitDisabled
            ? 'bg-gradient-to-r from-blue-500 to-blue-700 opacity-70 text-white'
            : 'bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white'
        }`}
        disabled={isSubmitDisabled}
        onClick={handleSearch}
      >
        Search
      </button>
    </div>
  );
};

export default SearchComponent;
