import {
    IConfirLicenceInvitationPayload,
    IConfirmEmailUpdatePayload,
    IConfirmPayload,
    IGetUser,
    ILoginPayload,
    ILoginResponse,
    IRegisterPayload,
    IRequestEmailUpdatePayload,
    IResetPasswordPayload,
    IUpdatePassword,
    IUpdatePasswordResponse,
    IUpdateUser,
} from 'types/Auth';
import { baseAPI } from './baseAPI';

export const authAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		login: builder.mutation<ILoginResponse, ILoginPayload>({
			query(body) {
				return {
					url: '/users-permissions/auth/login',
					method: 'POST',
					body,
				};
			},
		}),
		register: builder.mutation<ILoginResponse, IRegisterPayload>({
			query(body) {
				return {
					url: '/auth/local/register',
					method: 'POST',
					body,
				};
			},
		}),
		forgotPassword: builder.mutation<void, { email: string }>({
			query(payload) {
				return {
					url: '/auth/forgot-password',
					method: 'POST',
					body: payload,
				};
			},
		}),
		resetPassword: builder.mutation<void, IResetPasswordPayload>({
			query(payload) {
				return {
					url: '/auth/reset-password',
					method: 'POST',
					body: payload,
				};
			},
		}),
		getUser: builder.mutation<IGetUser, void>({
			query() {
				return {
					url: '/users/me',
					method: 'GET',
				};
			},
		}),
		updateUser: builder.mutation<void, IGetUser | IUpdateUser>({
			query(payload) {
				return {
					url: '/users-permissions/users/me',
					method: 'PUT',
					body: payload,
				};
			},
		}),
		updateUnregisteredUser: builder.mutation<
			void,
			{
				id: number;
				resetPasswordToken: string;
				firstName: string;
				lastName: string;
				password: string;
			}
		>({
			query(payload) {
				return {
					url: '/users-permissions/users/updateUnregisteredUser',
					method: 'PUT',
					body: payload,
				};
			},
		}),
		updateUserPassword: builder.mutation<
			IUpdatePasswordResponse,
			IUpdatePassword
		>({
			query(payload) {
				return {
					url: '/auth/change-password',
					method: 'POST',
					body: payload,
				};
			},
		}),
		requestEmailUpdate: builder.mutation<void, IRequestEmailUpdatePayload>({
			query(payload) {
				return {
					url: '/users-permissions/users/request-email-update',
					method: 'POST',
					body: payload,
				};
			},
		}),
		confirmEmailUpdate: builder.mutation<void, IConfirmEmailUpdatePayload>({
			query(payload) {
				return {
					url: '/users-permissions/users/confirm-email-update',
					method: 'POST',
					body: payload,
				};
			},
		}),
		confirmUserAndLogin: builder.mutation<ILoginResponse, IConfirmPayload>({
			query(payload) {
				return {
					url: '/users-permissions/users/confirm-user',
					method: 'POST',
					body: payload,
				};
			},
		}),
		confirmUserLicenceSelection: builder.mutation<
			void,
			IConfirLicenceInvitationPayload
		>({
			query(payload) {
				return {
					url: '/users-permissions/users/confirm-licence',
					method: 'POST',
					body: payload,
				};
			},
		}),
	}),
});

export const {
	useLoginMutation,
	useRegisterMutation,
	useGetUserMutation,
	useUpdateUserMutation,
	useUpdateUnregisteredUserMutation,
	useUpdateUserPasswordMutation,
	useForgotPasswordMutation,
	useResetPasswordMutation,
	useConfirmUserAndLoginMutation,
	useConfirmUserLicenceSelectionMutation,
	useRequestEmailUpdateMutation,
	useConfirmEmailUpdateMutation,
} = authAPI;
