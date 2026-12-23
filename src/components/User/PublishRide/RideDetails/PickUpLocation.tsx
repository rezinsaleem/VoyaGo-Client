import { useEffect, useRef, useState } from 'react';
import { InfoWindow, Map, Marker, useMap } from '@vis.gl/react-google-maps';
import { FaChevronRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useMapsAvailable } from '../../../maps/availability';
import MapUnavailable from '../../../maps/MapUnavailable';
import PlacesAutocomplete from '../../../maps/PlacesAutocomplete';
import type { SelectedPlace } from '../../../maps/placeSearch';
import { useAppDispatch } from '../../../../service/redux/hooks';
import { dropOffChosen, pickUpChosen } from '../../../../service/redux/slices/rideDraftSlice';
import { splitPlace } from '../../../../utils/place';
import Button from '../../../ui/Button';
import WizardBoard from '../../../ui/WizardBoard';

interface PickUpLocationProps {
  heading: string;
  navigateRoute: string;
  step: 'pickUp' | 'dropOff';
}

const PickUpLocation: React.FC<PickUpLocationProps> = ({ heading, navigateRoute, step }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [position, setPosition] = useState({ lat: 11.8747, lng: 75.3704 });
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState('');
  const hasSelectedLocation = useRef(false);
  const mapsAvailable = useMapsAvailable();
  const isPickUp = step === 'pickUp';

  useEffect(() => {
    if (!navigator.geolocation || hasSelectedLocation.current) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (!hasSelectedLocation.current) {
          setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        }
      },
      // Denied or unavailable: keep the default centre.
      () => undefined,
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  const handleSelect = ({ address, lat, lng }: SelectedPlace) => {
    setPosition({ lat, lng });
    setAddress(address);
    hasSelectedLocation.current = true;
    setOpen(true);
  };

  const handleContinue = () => {
    if (!address) return;
    const place = { lat: position.lat, lng: position.lng, address };
    dispatch(isPickUp ? pickUpChosen(place) : dropOffChosen(place));
    navigate(navigateRoute);
  };

  return (
    <WizardBoard step={isPickUp ? 0 : 1} title={heading} wide>
      <div className="grid md:min-h-[calc(100vh-22rem)] md:grid-cols-[minmax(0,28rem)_1fr]">
        <div className="space-y-6 px-5 py-8 md:pl-10 md:pr-8">
          <div className="field-box panel">
            <span className="field-label" aria-hidden>
              {isPickUp ? 'Pick-up point' : 'Drop-off point'}
            </span>
            <PlacesAutocomplete
              label={isPickUp ? 'Pick-up point' : 'Drop-off point'}
              placeholder="Street, landmark or town"
              className="field-input"
              onSelect={handleSelect}
              onClear={() => setAddress('')}
            />
          </div>

          {address && (
            <p className="border-l-[6px] border-marigold bg-chalk-deep p-4">
              <span className="field-label block">
                {isPickUp ? 'Picking up at' : 'Dropping off at'}
              </span>
              <span className="text-lg font-semibold">{splitPlace(address).name}</span>
              <span className="block text-sm text-tar/70">{address}</span>
            </p>
          )}

          <details className="group border-t-[3px] border-tar pt-4">
            <summary className="letter cursor-pointer list-none text-letter-xs text-enamel">
              <FaChevronRight
                aria-hidden
                className="mr-2 inline-block text-sm transition-transform group-open:rotate-90"
              />
              Why an exact spot?
            </summary>
            <p className="mt-2 text-tar/80">
              Passengers search by distance. An exact {isPickUp ? 'pick-up' : 'drop-off'} point
              shows them how far they are from you, and gives everyone the same place to meet.
            </p>
          </details>

          <Button
            paint="vermilion"
            size="md"
            className="w-full"
            onClick={handleContinue}
            disabled={!address}
          >
            continue
          </Button>
          {!address && (
            <p className="text-sm text-tar/70">Choose a suggestion from the list to continue.</p>
          )}
        </div>

        <div className="h-[55vh] border-t-[3px] border-tar md:h-auto md:border-l-[3px] md:border-t-0">
          {mapsAvailable ? (
            <Map defaultCenter={position} defaultZoom={12} gestureHandling="cooperative">
              <PanTo position={position} />
              <Marker position={position} onClick={() => setOpen(true)} />
              {open && address && (
                <InfoWindow position={position} onCloseClick={() => setOpen(false)}>
                  <p className="font-semibold">{splitPlace(address).name}</p>
                </InfoWindow>
              )}
            </Map>
          ) : (
            <MapUnavailable className="h-full border-0" />
          )}
        </div>
      </div>
    </WizardBoard>
  );
};

export default PickUpLocation;

/** Moves the (uncontrolled) map to follow the selected position. */
function PanTo({ position }: { position: google.maps.LatLngLiteral }) {
  const map = useMap();
  useEffect(() => {
    map?.panTo(position);
  }, [map, position]);
  return null;
}
