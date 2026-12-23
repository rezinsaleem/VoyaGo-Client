import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../service/redux/hooks';

/** Pages for signed-out visitors (home, sign-in, sign-up); signed-in users go to `redirectTo`. */
const GuestRoute = ({
  redirectTo,
  area = 'user',
}: {
  redirectTo: string;
  area?: 'user' | 'admin';
}) => {
  const loggedIn = useAppSelector((state) => state[area].loggedIn);
  return loggedIn ? <Navigate to={redirectTo} replace /> : <Outlet />;
};

export default GuestRoute;
