import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import MapsLayout from './components/maps/MapsLayout';
import AdminPrivateRoute from './utils/AdminPrivateRoute';
import GuestRoute from './utils/GuestRoute';
import Loading from './utils/Loading';
import UserPrivateRoute from './utils/UserPrivateRoute';

// Each page is its own chunk: visitors download only what the page they open needs.
const HomePage = lazy(() => import('./pages/user/HomePage'));
const SignInPage = lazy(() => import('./pages/user/SignInPage'));
const SignUpPage = lazy(() => import('./pages/user/SignUpPage'));
const UserForgotPassword = lazy(() => import('./pages/user/UserForgotPassword'));

const RideHomePage = lazy(() => import('./pages/user/RideHomePage'));
const RideResultsPage = lazy(() => import('./pages/user/RideResultsPage'));
const RideOverviewPage = lazy(() => import('./pages/user/RideOverviewPage'));
const UserProfilePage = lazy(() => import('./pages/user/UserProfilePage'));
const UserInboxPage = lazy(() =>
  import('./pages/user/UserInboxPage').then((m) => ({ default: m.UserInboxPage })),
);

const PublishRidePage = lazy(() => import('./pages/user/PublishRidePage'));
const RidePickUpPage = lazy(() => import('./pages/user/RidePickUpPage'));
const RideDropOffPage = lazy(() => import('./pages/user/RideDropOffPage'));
const RideRoutePage = lazy(() => import('./pages/user/RideRoutePage'));
const RideDatePage = lazy(() => import('./pages/user/RideDatePage'));
const RideVehiclePage = lazy(() => import('./pages/user/RideVehiclePage'));
const RideCompletePage = lazy(() => import('./pages/user/RideCompletePage'));
const RidePlanPage = lazy(() => import('./pages/user/RidePlanPage'));

const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminHomePage = lazy(() => import('./pages/admin/AdminHomePage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminRidesPage = lazy(() => import('./pages/admin/AdminRidesPage'));
const AdminIdApprovalPage = lazy(() => import('./pages/admin/AdminIdApprovalPage'));
const AdminUserIdPage = lazy(() => import('./pages/admin/AdminUserIdPage'));

const PageLoading = () => (
  <div className="flex h-screen items-center justify-center" role="status" aria-label="Loading">
    <Loading />
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          {/* Signed-out visitors */}
          <Route element={<GuestRoute redirectTo="/ride-home" />}>
            <Route element={<MapsLayout />}>
              <Route path="/" element={<HomePage />} />
            </Route>
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/forgot-password" element={<UserForgotPassword />} />
          </Route>

          {/* Signed-in users */}
          <Route element={<UserPrivateRoute />}>
            <Route path="/profile" element={<UserProfilePage />} />
            <Route path="/inbox/:riderDetails?" element={<UserInboxPage />} />
            <Route path="/ride-results" element={<RideResultsPage />} />
            <Route path="/ride-overview" element={<RideOverviewPage />} />
            <Route path="/publish-ride" element={<PublishRidePage />} />
            <Route path="/ride-details" element={<RideDatePage />} />
            <Route path="/ride-vehicle" element={<RideVehiclePage />} />
            <Route path="/ride-complete" element={<RideCompletePage />} />
            <Route path="/ride-plan" element={<RidePlanPage />} />

            {/* Pages with maps or place search load the Google Maps API */}
            <Route element={<MapsLayout />}>
              <Route path="/ride-home" element={<RideHomePage />} />
              <Route path="/ride-pickup" element={<RidePickUpPage />} />
              <Route path="/ride-dropoff" element={<RideDropOffPage />} />
              <Route path="/ride-route" element={<RideRoutePage />} />
            </Route>
          </Route>

          {/* Admin */}
          <Route element={<GuestRoute area="admin" redirectTo="/admin/dashboard" />}>
            <Route path="/admin" element={<AdminLoginPage />} />
          </Route>
          <Route path="/admin" element={<AdminPrivateRoute />}>
            <Route path="dashboard" element={<AdminHomePage />} />
            <Route path="user-management" element={<AdminUsersPage />} />
            <Route path="ride-management" element={<AdminRidesPage />} />
            <Route path="ID-approval" element={<AdminIdApprovalPage />} />
            <Route path="users/:id" element={<AdminUserIdPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
