import { useEffect, useState } from 'react';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import io, { Socket } from 'socket.io-client';

import { updateSocket } from './slices/socketSlice';
import { AppDispatch, RootState } from './store';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export const useDebounce = (value: string, delay = 500) => {
	const [debouncedValue, setDebouncedValue] = useState(value);

	useEffect(() => {
		const id = setTimeout(() => {
			setDebouncedValue(value);
		}, delay);

		return () => {
			clearTimeout(id);
		};
	}, [value, delay]);

	return debouncedValue;
};

export const useSocket = () => {
	const dispatch = useAppDispatch();
	const socket = useAppSelector((state) => state.socket.socket);

	useEffect(() => {
		const token = localStorage.getItem('accessToken');

		if (!socket || !socket.connected) {
			const socketIo: Socket = io(process.env.SOCKET_URL || '', {
				auth: {
					token,
				},
				transports: ['websocket'],
			});

			dispatch(updateSocket({ socket: socketIo }));

			return () => {
				socketIo.disconnect();
			};
		}

		return () => null;
		// eslint-disable-next-line
	}, []);

	return socket;
};
