import { APIProvider } from '@vis.gl/react-google-maps';
import { Outlet } from 'react-router-dom';
import { MapsAvailableContext } from './availability';

const API_KEY: string | undefined = import.meta.env.VITE_GOOGLE_API;

if (!API_KEY) {
  // For developers only; travellers see plain-language notices and a city list.
  console.warn(
    'VoyaGo: VITE_GOOGLE_API is not set, so maps are off and place search uses built-in cities.',
  );
}

/**
 * Loads the Google Maps JavaScript API for the routes that need it (search and
 * the publish-ride wizard) instead of for every page. Without a key the pages
 * still render: place search falls back to a built-in list of cities and maps
 * show a notice.
 */
const MapsLayout = () => (
  <MapsAvailableContext.Provider value={!!API_KEY}>
    {API_KEY ? (
      <APIProvider apiKey={API_KEY}>
        <Outlet />
      </APIProvider>
    ) : (
      <Outlet />
    )}
  </MapsAvailableContext.Provider>
);

export default MapsLayout;
