import { configureStore } from '@reduxjs/toolkit';

import { shazamCoreApi } from './services/shazamCore';
import { authApi } from './services/authApi';
import playerReducer from './features/playerSlice';
import authReducer from './features/authSlice';

export const store = configureStore({
  reducer: {
    [shazamCoreApi.reducerPath]: shazamCoreApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
    player: playerReducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) => 
    getDefaultMiddleware().concat(shazamCoreApi.middleware, authApi.middleware),
});
