import {
	IRecaptchaVerifyPayload,
	IRecaptchaVerifyResponse,
} from 'types/Recaptcha';

import { baseAPI } from './baseAPI';

export const recaptchaAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		verify: builder.mutation<IRecaptchaVerifyResponse, IRecaptchaVerifyPayload>(
			{
				query(body) {
					return {
						url: '/recaptcha/verify',
						method: 'POST',
						body,
					};
				},
			}
		),
	}),
});

export const { useVerifyMutation } = recaptchaAPI;
