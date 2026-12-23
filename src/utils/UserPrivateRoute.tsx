import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { toast } from 'react-toastify';
import { userApi } from '../api';
import { useAppDispatch, useAppSelector } from '../service/redux/hooks';
import { endUserSession } from '../service/redux/session';
import Loading from './Loading';

/**
 * Renders signed-in pages. Checks once per session view that the account hasn't
 * been blocked by an admin since sign-in; a blocked user is signed out.
 */
const UserPrivateRoute = () => {
  const { loggedIn, userId } = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const [checking, setChecking] = useState(loggedIn);

  useEffect(() => {
    if (!loggedIn) return;
    let cancelled = false;
    userApi
      .accountStatus(userId)
      .then(({ message }) => {
        if (!cancelled && message === 'Blocked') {
          toast.error('Your account has been blocked.');
          dispatch(endUserSession());
        }
      })
      // Network trouble shouldn't lock people out; the API still enforces auth.
      .catch(() => undefined)
      .finally(() => !cancelled && setChecking(false));
    return () => {
      cancelled = true;
    };
  }, [dispatch, loggedIn, userId]);

  if (checking) {
    return (
      <div className="flex flex-row justify-center items-center h-screen">
        <Loading />
      </div>
    );
  }
  return loggedIn ? <Outlet /> : <Navigate to="/signin" replace />;
};

export default UserPrivateRoute;
