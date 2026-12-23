import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it } from 'vitest';
import { tokens } from '../../api/tokens';
import type { Session } from '../../api/types';
import { endAdminSession, endUserSession, startAdminSession, startUserSession } from './session';
import adminAuthSlice from './slices/adminAuthSlice';
import rideDraftSlice, { pickUpChosen } from './slices/rideDraftSlice';
import userAuthSlice, { profileUpdated } from './slices/userAuthSlice';

const makeStore = () =>
  configureStore({
    reducer: {
      user: userAuthSlice.reducer,
      admin: adminAuthSlice.reducer,
      rideDraft: rideDraftSlice.reducer,
    },
  });

const session: Session = {
  message: 'Success',
  token: 'access-1',
  refreshToken: 'refresh-1',
  _id: 'u1',
  name: 'Asha',
  email: 'asha@example.com',
  phoneNumber: '9876543210',
  image: '',
  isVerified: 'true',
};

beforeEach(() => localStorage.clear());

describe('user session', () => {
  it('stores tokens and the profile together', () => {
    const store = makeStore();
    store.dispatch(startUserSession(session));

    expect(tokens.userAccess()).toBe('access-1');
    expect(tokens.userRefresh()).toBe('refresh-1');
    expect(store.getState().user).toMatchObject({
      loggedIn: true,
      userId: 'u1',
      user: 'Asha',
      isVerified: 'true',
    });
    // Tokens never end up in (persisted) Redux state.
    expect(JSON.stringify(store.getState())).not.toContain('access-1');
  });

  it('profile updates keep the rest of the profile', () => {
    const store = makeStore();
    store.dispatch(startUserSession(session));
    store.dispatch(profileUpdated({ user: 'Asha K' }));
    expect(store.getState().user).toMatchObject({ user: 'Asha K', isVerified: 'true' });
  });

  it('sign-out clears tokens, profile and any ride draft', () => {
    const store = makeStore();
    store.dispatch(startUserSession(session));
    store.dispatch(pickUpChosen({ lat: 1, lng: 2, address: 'Kochi' }));

    store.dispatch(endUserSession());

    expect(tokens.userAccess()).toBeNull();
    expect(store.getState().user.loggedIn).toBe(false);
    expect(store.getState().rideDraft.pickUp).toBeNull();
  });
});

describe('admin session', () => {
  it('is independent of the user session', () => {
    const store = makeStore();
    store.dispatch(startUserSession(session));
    store.dispatch(startAdminSession('Admin', 'admin-token'));
    expect(tokens.admin()).toBe('admin-token');
    expect(store.getState().admin).toMatchObject({ name: 'Admin' });

    store.dispatch(endAdminSession());
    expect(tokens.admin()).toBeNull();
    expect(tokens.userAccess()).toBe('access-1');
    expect(store.getState().user.loggedIn).toBe(true);
  });
});
