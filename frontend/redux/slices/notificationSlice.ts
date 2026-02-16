import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface NotificationState {
	message: string;
	experimentId: number;
	status: string;
	timestamp: number;
}

const initialState: Partial<NotificationState> = {};

const notificationSlice = createSlice({
	name: 'notification',
	initialState,
	reducers: {
		setNotification(state, action: PayloadAction<NotificationState>) {
			const payload = action.payload;
			state.experimentId = payload.experimentId;
			state.message = payload.message;
			state.status = payload.status;
			state.timestamp = payload.timestamp;
		},
	},
});

export const { setNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
