import { ILog, ILogPayload } from 'types/Log';

import { baseAPI } from './baseAPI';

export const logAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		getLogs: builder.query<ILog[], number>({
			query(experimentId) {
				return {
					url: `/logs?experiment=${experimentId}`,
					method: 'GET',
				};
			},
			keepUnusedDataFor: 0,
		}),
		getLog: builder.query<ILog, number>({
			query(id) {
				return {
					url: `/logs/${id}`,
					method: 'GET',
				};
			},
		}),
		createLog: builder.mutation<ILog, ILogPayload>({
			query(payload) {
				return {
					url: '/logs',
					method: 'POST',
					body: { data: payload },
				};
			},
		}),
		updateLog: builder.mutation<void, ILogPayload>({
			query(payload) {
				return {
					url: `/logs/${payload.id}`,
					method: 'PUT',
					body: { data: payload },
				};
			},
		}),
		deleteLog: builder.mutation<void, number>({
			query(logId) {
				return {
					url: `/logs/${logId}`,
					method: 'DELETE',
				};
			},
		}),
	}),
});

export const {
	useGetLogsQuery,
	useGetLogQuery,
	useCreateLogMutation,
	useUpdateLogMutation,
	useDeleteLogMutation,
} = logAPI;
