import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/** The signed-in user's profile. Tokens are not kept here (see api/tokens). */
export interface UserAuthState {
  user: string;
  userId: string;
  image: string;
  email: string;
  phoneNumber: string;
  isVerified?: string;
  loggedIn: boolean;
}

const initialState: UserAuthState = {
  user: '',
  userId: '',
  image: '',
  email: '',
  phoneNumber: '',
  isVerified: '',
  loggedIn: false,
};

export const userAuthSlice = createSlice({
  name: 'userAuth',
  initialState,
  reducers: {
    userLogin: (_state, action: PayloadAction<Omit<UserAuthState, 'loggedIn'>>) => ({
      ...action.payload,
      loggedIn: true,
    }),
    /** Changes some profile fields and keeps the rest. */
    profileUpdated: (
      state,
      action: PayloadAction<Partial<Omit<UserAuthState, 'loggedIn' | 'userId'>>>,
    ) => ({
      ...state,
      ...action.payload,
    }),
    userLogout: () => initialState,
  },
});

export const { userLogin, profileUpdated, userLogout } = userAuthSlice.actions;

export default userAuthSlice;
