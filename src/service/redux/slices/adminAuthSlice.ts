import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AdminState {
  name: string;
  loggedIn: boolean;
}

const initialState: AdminState = { name: '', loggedIn: false };

const adminAuthSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    adminLogin: (_state, action: PayloadAction<{ name: string }>) => ({
      name: action.payload.name,
      loggedIn: true,
    }),
    adminLogout: () => initialState,
  },
});

export const { adminLogin, adminLogout } = adminAuthSlice.actions;

export default adminAuthSlice;
