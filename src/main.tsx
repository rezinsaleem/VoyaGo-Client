import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import 'react-toastify/dist/ReactToastify.css';
import { PersistGate } from 'redux-persist/integration/react';
import { persistor, store } from './service/redux/store.ts';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { SocketProvider } from './context/SocketContext.tsx';
import ErrorBoundary from './utils/ErrorBoundary.tsx';
import { onSessionExpired } from './api';
import { userLogout } from './service/redux/slices/userAuthSlice';
import { adminLogout } from './service/redux/slices/adminAuthSlice';
import { toast } from 'react-toastify';

const GOOGLE_CLIENT = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// When a session can't be refreshed, clear it from the store; the route guards
// then send the user to the sign-in page.
onSessionExpired('user', () => {
  if (!store.getState().user.loggedIn) return;
  store.dispatch(userLogout());
  toast.info('Your session has expired. Please sign in again.', { toastId: 'session-expired' });
});
onSessionExpired('admin', () => {
  store.dispatch(adminLogout());
});

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <Provider store={store}>
      <SocketProvider>
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT}>
          <PersistGate loading={<div></div>} persistor={persistor}>
            <App />
          </PersistGate>
        </GoogleOAuthProvider>
        <ToastContainer />
      </SocketProvider>
    </Provider>
  </ErrorBoundary>,
);
