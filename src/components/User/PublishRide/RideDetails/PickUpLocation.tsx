import { useState, useEffect, useRef } from 'react';
import { Map, Marker, InfoWindow, useMap } from '@vis.gl/react-google-maps';
import { motion } from 'framer-motion';
import PlacesAutocomplete from '../../../maps/PlacesAutocomplete';
import type { SelectedPlace } from '../../../maps/placeSearch';
import MapUnavailable from '../../../maps/MapUnavailable';
import { useMapsAvailable } from '../../../maps/availability';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import Navbar from '../../Home/Navbar';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../../../service/redux/hooks';
import { dropOffChosen, pickUpChosen } from '../../../../service/redux/slices/rideDraftSlice';

const MySwal = withReactContent(Swal);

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

  useEffect(() => {
    if (navigator.geolocation && !hasSelectedLocation.current) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          if (!hasSelectedLocation.current) {
            setPosition({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
          }
        },
        // Denied or unavailable: keep the default centre.
        () => undefined,
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        },
      );

      return () => {
        navigator.geolocation.clearWatch(watchId);
      };
    }
  }, []);

  const handleShowModal = () => {
    MySwal.fire({
      title: 'Why Exact Location?',
      html: '<p>Your exact location helps us provide you with the most accurate and convenient pickup options.</p>',
      icon: 'info',
      confirmButtonText: 'Got it!',
      customClass: {
        popup: 'rounded-xl',
        confirmButton:
          'bg-blue-500 hover:bg-blue-600 text-white font-medium px-4 py-2 rounded-full',
      },
      buttonsStyling: false,
    });
  };

  const handleSelect = ({ address, lat, lng }: SelectedPlace) => {
    setPosition({ lat, lng });
    setAddress(address);
    hasSelectedLocation.current = true;
    setOpen(true);
  };

  const handleContinue = () => {
    if (!address) return;
    const place = { lat: position.lat, lng: position.lng, address };
    dispatch(step === 'pickUp' ? pickUpChosen(place) : dropOffChosen(place));
    navigate(navigateRoute);
  };

  return (
    <>
      <Navbar />
      <div className="flex items-center">
        <div className="w-1/2 p-5">
          <motion.h1
            className="text-4xl text-slate-700 text-center font-bold mb-7"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            {heading}
          </motion.h1>
          <button
            className="font-medium py-3 px-4 w-[200px] text-gray-500 border-2 border-gray-300 rounded-full mb-5"
            onClick={handleShowModal}
          >
            why exact location?
          </button>
          <PlacesAutocomplete
            label={heading}
            placeholder="Enter the address"
            className="w-full text-gray-600 font-semibold p-3 py-4 border border-gray-300 rounded-md"
            onSelect={handleSelect}
            onClear={() => setAddress('')}
          />
          <div className="flex justify-center mt-1">
            <button
              className={`bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white font-medium py-3 px-4 w-[200px] shadow-lg rounded-full transition duration-300 ease-in-out transform hover:scale-105 mt-10 ${!address ? 'opacity-50 cursor-not-allowed' : ''}`}
              onClick={handleContinue}
              // Only once a suggested place is picked: typed text alone has no coordinates.
              disabled={!address}
            >
              continue
            </button>
          </div>
        </div>

        <div className="w-1/2 p-5">
          <div className="w-[100%] h-[100vh]">
            {mapsAvailable ? (
              <Map defaultCenter={position} defaultZoom={12}>
                <PanTo position={position} />
                <Marker position={position} onClick={() => setOpen(true)} />
                {open && (
                  <InfoWindow position={position} onCloseClick={() => setOpen(false)}>
                    <div>
                      <p>I'm here!</p>
                    </div>
                  </InfoWindow>
                )}
              </Map>
            ) : (
              <MapUnavailable />
            )}
          </div>
        </div>
      </div>
    </>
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
