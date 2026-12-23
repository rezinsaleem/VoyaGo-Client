import { createContext, useContext } from 'react';

/** False when no Google Maps key is configured (see MapsLayout). */
export const MapsAvailableContext = createContext(false);

export const useMapsAvailable = () => useContext(MapsAvailableContext);

export const MAPS_UNAVAILABLE =
  'Maps need a Google Maps API key (VITE_GOOGLE_API in the client .env).';
