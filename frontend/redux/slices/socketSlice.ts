import { PayloadAction, createSlice } from '@reduxjs/toolkit';

import { Socket } from 'socket.io-client';

export interface SocketState {
	socket?: Socket | null;
	experimentRoom?: number;
}

const initialState: Partial<SocketState> = {};

const socketSlice = createSlice({
	name: 'socket',
	initialState,
	reducers: {
		updateSocket(state, action: PayloadAction<SocketState>) {
			const payload = action.payload;
			// @ts-ignore
			state.socket = payload.socket;
		},
		updateRoom(state, action: PayloadAction<SocketState>) {
			const payload = action.payload;
			state.experimentRoom = payload.experimentRoom;
		},
	},
});

export const { updateSocket, updateRoom } = socketSlice.actions;
export default socketSlice.reducer;
