import { configureStore } from '@reduxjs/toolkit';

import { baseAPI } from './api/baseAPI';
import experimentReducer from './slices/experimentSlice';
import folderReducer from './slices/folderSlice';
import notificationReducer from './slices/notificationSlice';
import projectReducer from './slices/projectSlice';
import socketReducer from './slices/socketSlice';
import userReducer from './slices/userSlice';

export const store = configureStore({
	reducer: {
		user: userReducer,
		project: projectReducer,
		notification: notificationReducer,
		experiment: experimentReducer,
		folder: folderReducer,
		socket: socketReducer,
		[baseAPI.reducerPath]: baseAPI.reducer,
	},
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({
			serializableCheck: false,
		}).concat(baseAPI.middleware),
});

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
