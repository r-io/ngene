import { IGetUser } from 'types/Auth';
import {
    IAccountLicense,
    ICreateFreeLicensePayload,
    ICreateLicensePayload,
    IGetMemberResponse,
    IInviteUserPayload,
    IRemoveUserPayload
} from 'types/UserLicense';
import { baseAPI } from './baseAPI';

export const userLicense = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		getUserLicense: builder.query<IGetUser, void>({
			query() {
				return {
					url: `/user-licenses`,
					method: 'GET',
				};
			},
		}),
		leaveTeam: builder.mutation<void, number>({
			query(payload) {
				return {
					url: `/user-license/leave-team/`,
					method: 'POST',
					body: { userLicenseId: payload },
				};
			},
		}),
		getMember: builder.mutation<IGetMemberResponse, string>({
			query(payload) {
				return {
					url: '/user-license/member',
					method: 'POST',
					body: { email: payload },
				};
			},
		}),
		inviteUser: builder.mutation<void, IInviteUserPayload>({
			query(payload) {
				return {
					url: '/user-license/invite-user',
					method: 'POST',
					body: payload,
				};
			},
		}),
		removeUser: builder.mutation<void, IRemoveUserPayload>({
			query(payload) {
				return {
					url: '/user-license/remove-user',
					method: 'POST',
					body: payload,
				};
			},
		}),
		createLicense: builder.mutation<void, ICreateLicensePayload>({
			query(payload) {
				return {
					url: '/user-license/create-license',
					method: 'POST',
					body: payload,
				};
			},
		}),
		getPrices: builder.query<[IAccountLicense], void>({
			query() {
				return {
					url: `/license-prices`,
					method: 'GET',
				};
			},
		}),
		createFreeUserLicense: builder.mutation<void, ICreateFreeLicensePayload>({
			query(payload) {
				return {
					url: '/user-license/create-free-user-license',
					method: 'POST',
					body: payload,
				};
			},
		}),
		completePausedPurchase: builder.mutation<{message:string,successURL:string}, {email:string}>({
			query(payload) {
				return {
					url: '/user-license/complete-paused-purchase',
					method: 'POST',
					body: payload,
				};
			},
		}),
		resyncPurchases: builder.mutation<{message:string,successURL:string}, {email:string}>({
			query(payload) {
				return {
					url: '/user-license/resync-purchases',
					method: 'POST',
					body: payload,
				};
			},
		}),
		resyncInvoices: builder.mutation<{message:string,successURL:string}, {}>({
			query(payload) {
				return {
					url: '/user-license/resync-invoices',
					method: 'POST',
					body: payload,
				};
			},
		}),
		refreshInvoiceUrl: builder.mutation<{success:boolean, data:any}, string>({
			query(invoiceId) {
				return {
					url: `/user-license/refresh-invoice/${invoiceId}`,
					method: 'PUT',
				};
			},
		}),
	}),
});

export const {
	useCompletePausedPurchaseMutation,
	useGetUserLicenseQuery,
	useLeaveTeamMutation,
	useGetMemberMutation,
	useInviteUserMutation,
	useRemoveUserMutation,
	useCreateLicenseMutation,
	useGetPricesQuery,
	useCreateFreeUserLicenseMutation,
	useResyncPurchasesMutation,
	useResyncInvoicesMutation,
	useRefreshInvoiceUrlMutation
} = userLicense;
