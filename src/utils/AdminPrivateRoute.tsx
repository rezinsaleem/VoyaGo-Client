import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../service/redux/hooks';

/** Renders admin pages for a signed-in admin; otherwise the admin sign-in page. */
const AdminPrivateRoute = () => {
  const loggedIn = useAppSelector((state) => state.admin.loggedIn);
  return loggedIn ? <Outlet /> : <Navigate to="/admin" replace />;
};

export default AdminPrivateRoute;
