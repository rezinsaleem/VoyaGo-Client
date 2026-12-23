import { configureStore } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';

import userAuthSlice from './slices/userAuthSlice';
import adminAuthSlice from './slices/adminAuthSlice';
import rideDraftSlice from './slices/rideDraftSlice';

const userPersistConfig = { key: 'userAuth', storage, version: 1 };
const adminPersistConfig = { key: 'adminAuth', storage, version: 1 };
const draftPersistConfig = { key: 'rideDraft', storage, version: 1 };

const userAuthPersistReducer = persistReducer(userPersistConfig, userAuthSlice.reducer);
const adminAuthPersistReducer = persistReducer(adminPersistConfig, adminAuthSlice.reducer);
const rideDraftPersistReducer = persistReducer(draftPersistConfig, rideDraftSlice.reducer);

export const store = configureStore({
  reducer: {
    user: userAuthPersistReducer,
    admin: adminAuthPersistReducer,
    rideDraft: rideDraftPersistReducer,
  },
  middleware: (getDefaultMiddleware) => {
    const middleware = getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    });
    return middleware;
  },
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
