import { useEffect, useState } from 'react';
import { Map, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useMapsAvailable } from '../../../maps/availability';
import MapUnavailable from '../../../maps/MapUnavailable';
import { useAppDispatch, useAppSelector } from '../../../../service/redux/hooks';
import { routeChosen } from '../../../../service/redux/slices/rideDraftSlice';
import { splitPlace } from '../../../../utils/place';
import Button from '../../../ui/Button';
import WizardBoard from '../../../ui/WizardBoard';

const RideRoute = () => {
  const position = { lat: 11.8747, lng: 75.3704 };
  const mapsAvailable = useMapsAvailable();
  const navigate = useNavigate();
  const { pickUp, dropOff } = useAppSelector((state) => state.rideDraft);

  // Each step needs the ones before it.
  useEffect(() => {
    if (!pickUp || !dropOff) navigate('/publish-ride');
  }, [pickUp, dropOff, navigate]);

  return (
    <WizardBoard
      step={2}
      title="Which way are you driving?"
      intro={
        pickUp && dropOff
          ? `${splitPlace(pickUp.address).name} to ${splitPlace(dropOff.address).name}. Pick the road you'll actually take, so passengers along it can find you.`
          : undefined
      }
      wide
    >
      <div className="relative h-[70vh] md:h-[calc(100vh-22rem)] md:min-h-[32rem]">
        {mapsAvailable ? (
          <Map
            defaultCenter={position}
            defaultZoom={8}
            fullscreenControl={false}
            gestureHandling="cooperative"
          >
            <Directions />
          </Map>
        ) : (
          <MapUnavailable className="h-full border-0" />
        )}
      </div>
    </WizardBoard>
  );
};

export default RideRoute;

function Directions() {
  const map = useMap();
  const routesLibrary = useMapsLibrary('routes');
  const [directionsService, setDirectionsService] = useState<google.maps.DirectionsService>();
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer>();
  const [routes, setRoutes] = useState<google.maps.DirectionsRoute[]>([]);
  const [routeIndex, setRouteIndex] = useState(0);
  const selected = routes[routeIndex];
  const leg = selected?.legs[0];
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { pickUp, dropOff } = useAppSelector((state) => state.rideDraft);

  useEffect(() => {
    if (!routesLibrary || !map) return;
    setDirectionsService(new routesLibrary.DirectionsService());
    setDirectionsRenderer(
      new routesLibrary.DirectionsRenderer({
        map,
        polylineOptions: { strokeColor: '#1b2c6b', strokeWeight: 6, strokeOpacity: 0.9 },
      }),
    );
  }, [routesLibrary, map]);

  useEffect(() => {
    if (!directionsRenderer || !directionsService || !pickUp || !dropOff) return;
    directionsService
      .route({
        origin: { lat: pickUp.lat, lng: pickUp.lng },
        destination: { lat: dropOff.lat, lng: dropOff.lng },
        travelMode: google.maps.TravelMode.DRIVING,
        provideRouteAlternatives: true,
      })
      .then((response) => {
        directionsRenderer.setDirections(response);
        setRoutes(response.routes);
      })
      .catch(() => toast.error('No driving route found between these places.'));
  }, [directionsRenderer, directionsService, pickUp, dropOff]);

  useEffect(() => {
    directionsRenderer?.setRouteIndex(routeIndex);
  }, [routeIndex, directionsRenderer]);

  const handleContinue = () => {
    dispatch(
      routeChosen({
        routeName: selected.summary,
        start_address: leg.start_address,
        end_address: leg.end_address,
        distance: leg.distance?.text ?? '',
        duration: leg.duration?.text ?? '',
      }),
    );
    navigate('/ride-details');
  };

  if (!leg) return null;

  return (
    <div className="panel absolute inset-x-3 bottom-3 z-10 max-h-[60%] overflow-y-auto shadow-lift md:inset-x-auto md:bottom-auto md:right-6 md:top-6 md:w-96">
      <fieldset className="p-5">
        <legend className="letter float-left w-full text-letter-sm text-enamel">
          Choose a road
        </legend>
        <div className="clear-both space-y-2 pt-2">
          {routes.map((route, index) => {
            const l = route.legs[0];
            const active = index === routeIndex;
            return (
              <label
                key={`${route.summary}-${index}`}
                className={`flex cursor-pointer items-center justify-between gap-3 border-[3px] p-3 transition-colors ${
                  active ? 'border-tar bg-marigold' : 'border-tar/30 hover:border-tar'
                }`}
              >
                <input
                  type="radio"
                  name="route"
                  className="sr-only"
                  checked={active}
                  onChange={() => setRouteIndex(index)}
                />
                <span className="font-semibold">Via {route.summary || 'the fastest road'}</span>
                <span className="figures shrink-0 text-sm">
                  {l.distance?.text} · {l.duration?.text}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="border-t-[3px] border-tar p-5">
        <Button paint="vermilion" size="md" className="w-full" onClick={handleContinue}>
          continue
        </Button>
      </div>
    </div>
  );
}
