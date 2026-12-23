import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { forwardRef, KeyboardEvent, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useMapsAvailable } from './availability';
import { createCitySearch } from './indianCities';
import { createPlaceSearch, PlaceSearch, PlaceSuggestion, SelectedPlace } from './placeSearch';

interface Props {
  /** Accessible name; also the placeholder unless one is given. */
  label: string;
  placeholder?: string;
  className?: string;
  defaultValue?: string;
  onSelect(place: SelectedPlace): void;
  /** Called when the text changes after a selection (the selection is no longer valid). */
  onClear?(): void;
}

const DEBOUNCE_MS = 250;

/**
 * Address input with Google place suggestions. Follows the WAI-ARIA combobox
 * pattern: arrow keys move through suggestions, Enter picks, Escape closes, and
 * screen readers hear the active option and the result count.
 */
const PlacesInput = forwardRef<HTMLInputElement, Props & { search: PlaceSearch | null }>(
  function PlacesInput(
    { label, placeholder, className, defaultValue = '', onSelect, onClear, search },
    ref,
  ) {
    const [text, setText] = useState(defaultValue);
    const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
    const [active, setActive] = useState(-1);
    const [open, setOpen] = useState(false);
    const [error, setError] = useState('');
    const query = useRef(0);
    const listId = useId();
    const optionId = (i: number) => `${listId}-opt-${i}`;

    useEffect(() => {
      if (!search || !open) return;
      const current = ++query.current;
      const timer = setTimeout(async () => {
        try {
          const results = await search.suggest(text);
          if (current !== query.current) return; // a newer query is in flight
          setSuggestions(results);
          setActive(-1);
          setError('');
        } catch {
          if (current === query.current) setError('Address suggestions are unavailable right now.');
        }
      }, DEBOUNCE_MS);
      return () => clearTimeout(timer);
    }, [search, text, open]);

    const pick = async (suggestion: PlaceSuggestion) => {
      setText(suggestion.label);
      setOpen(false);
      setSuggestions([]);
      try {
        onSelect(await suggestion.resolve());
        search?.reset();
      } catch {
        setError('Could not find that place. Please try another.');
      }
    };

    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'ArrowDown' && suggestions.length) {
        e.preventDefault();
        setOpen(true);
        setActive((i) => (i + 1) % suggestions.length);
      } else if (e.key === 'ArrowUp' && suggestions.length) {
        e.preventDefault();
        setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
      } else if (e.key === 'Enter' && open && active >= 0) {
        e.preventDefault();
        void pick(suggestions[active]);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    const expanded = open && suggestions.length > 0;

    return (
      <div className="relative w-full">
        <input
          ref={ref}
          type="text"
          role="combobox"
          aria-label={label}
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-activedescendant={expanded && active >= 0 ? optionId(active) : undefined}
          aria-invalid={error ? true : undefined}
          autoComplete="off"
          disabled={!search}
          placeholder={search ? (placeholder ?? label) : 'Loading maps…'}
          className={className}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
            onClear?.();
          }}
          onKeyDown={onKeyDown}
          onFocus={() => text && setOpen(true)}
          // Let a click on an option land before the list closes.
          onBlur={() => setTimeout(() => setOpen(false), 150)}
        />
        <ul
          id={listId}
          role="listbox"
          aria-label={`${label} suggestions`}
          hidden={!expanded}
          className="absolute -left-[1.15rem] -right-[1.15rem] z-50 mt-3 max-h-72 overflow-auto border-[3px] border-tar bg-chalk text-left"
        >
          {suggestions.map((s, i) => (
            <li
              key={s.id}
              id={optionId(i)}
              role="option"
              aria-selected={i === active}
              className={`cursor-pointer border-b-2 border-tar/15 px-4 py-2.5 last:border-b-0 ${i === active ? 'bg-marigold' : 'hover:bg-chalk-deep'}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => void pick(s)}
              onMouseEnter={() => setActive(i)}
            >
              <span className="font-semibold text-tar">{s.main}</span>
              {s.secondary && <span className="ml-2 text-sm text-tar/70">{s.secondary}</span>}
            </li>
          ))}
        </ul>
        <p className="sr-only" aria-live="polite">
          {expanded ? `${suggestions.length} suggestions available` : ''}
        </p>
        {error && (
          <p role="alert" className="mt-1 text-sm font-medium text-vermilion">
            {error}
          </p>
        )}
      </div>
    );
  },
);

/** Google place suggestions (needs the Maps provider for the hook). */
const GooglePlacesInput = forwardRef<HTMLInputElement, Props>(
  function GooglePlacesInput(props, ref) {
    const places = useMapsLibrary('places');
    const search = useMemo(() => (places ? createPlaceSearch(places) : null), [places]);
    return <PlacesInput ref={ref} {...props} search={search} />;
  },
);

const citySearch = createCitySearch();

/** Google suggestions when Maps is configured; otherwise a built-in list of Indian cities. */
const PlacesAutocomplete = forwardRef<HTMLInputElement, Props>(
  function PlacesAutocomplete(props, ref) {
    const available = useMapsAvailable();
    return available ? (
      <GooglePlacesInput ref={ref} {...props} />
    ) : (
      <PlacesInput ref={ref} {...props} search={citySearch} />
    );
  },
);

export default PlacesAutocomplete;
