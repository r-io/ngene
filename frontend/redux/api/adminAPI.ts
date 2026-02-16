import {
	IGetFreeLicensesPayload,
	IGetLicensesPayload,
	IGetUsersPayload,
	ILicenseDetails,
	IUserDetails,
} from 'types/UserLicense';
import { baseAPI } from './baseAPI';

export const invoiceUpdateAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		// Get user Licenses
		getUserLicenses: builder.mutation<ILicenseDetails[], IGetLicensesPayload>({
			query(body) {
				return {
					url: '/analytics/licenses',
					method: 'POST',
					body,
				};
			},
		}),

		// Get free user Licenses
		getFreeUserLicenses: builder.mutation<ILicenseDetails[], IGetFreeLicensesPayload>({
			query(body) {
				return {
					url: '/analytics/free-licenses',
					method: 'POST',
					body,
				};
			},
		}),

		// Get users
		getUsers: builder.mutation<IUserDetails[], IGetUsersPayload>({
			query(body) {
				return {
					url: '/analytics/users',
					method: 'POST',
					body,
				};
			},
		}),
		// Calculate Cpu Usage
		calculateCpuUsage: builder.mutation<{}, {}>({
			query(body) {
				return {
					url: '/analytics/calculate-usage',
					method: 'POST',
					body,
				};
			},
		}),
	}),
});

export const {
	useGetUsersMutation,
	useGetUserLicensesMutation,
	useCalculateCpuUsageMutation,
	useGetFreeUserLicensesMutation,
} = invoiceUpdateAPI;
