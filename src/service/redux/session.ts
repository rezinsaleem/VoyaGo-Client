import { tokens } from '../../api/tokens';
import type { Session } from '../../api/types';
import { adminLogin, adminLogout } from './slices/adminAuthSlice';
import { userLogin, userLogout } from './slices/userAuthSlice';
import type { AppDispatch } from './store';

/**
 * Starting and ending sessions: tokens (localStorage) and profile (Redux) change
 * together, in one place, so the two can't drift apart.
 */
export const startUserSession = (session: Session) => (dispatch: AppDispatch) => {
  tokens.setUser({ token: session.token, refreshToken: session.refreshToken });
  dispatch(
    userLogin({
      user: session.name,
      userId: session._id,
      image: session.image ?? '',
      email: session.email,
      phoneNumber: session.phoneNumber,
      isVerified: session.isVerified,
    }),
  );
};

export const endUserSession = () => (dispatch: AppDispatch) => {
  tokens.clearUser();
  dispatch(userLogout());
};

export const startAdminSession = (name: string, token: string) => (dispatch: AppDispatch) => {
  tokens.setAdmin(token);
  dispatch(adminLogin({ name }));
};

export const endAdminSession = () => (dispatch: AppDispatch) => {
  tokens.clearAdmin();
  dispatch(adminLogout());
};
