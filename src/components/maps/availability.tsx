import { createContext, useContext } from 'react';

/** False when no Google Maps key is configured (see MapsLayout). */
export const MapsAvailableContext = createContext(false);

export const useMapsAvailable = () => useContext(MapsAvailableContext);

export const MAPS_UNAVAILABLE =
  'Maps need a Google Maps API key (VITE_GOOGLE_API in the client .env).';

/** Shown where a map would be when Maps isn't configured. */
export function MapUnavailable({ className = '' }: { className?: string }) {
  return (
    <div
      role="note"
      className={`flex h-full min-h-[300px] items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center text-gray-600 ${className}`}
    >
      {MAPS_UNAVAILABLE}
    </div>
  );
}
