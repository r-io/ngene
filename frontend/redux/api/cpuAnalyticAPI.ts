import { ICpuAnalytic } from 'types/CpuAnalytic';

import { baseAPI } from './baseAPI';

export const cpuAnalyticAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		getCpuAnalytics: builder.query<
			ICpuAnalytic[],
			{
				startDate: string;
				endDate: string;
			}
		>({
			query(param) {
				return {
					url: `/cpu-analytics/list?startDate=${param.startDate}&endDate=${param.endDate}`,
					method: 'GET',
				};
			},
			keepUnusedDataFor: 0,
		}),
	}),
});

export const { useGetCpuAnalyticsQuery } = cpuAnalyticAPI;
