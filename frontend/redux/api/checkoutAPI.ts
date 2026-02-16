import {
	ICheckoutPayload,
	ICheckoutResponse,
	ICheckoutSuccessPayload,
	ICustomCheckoutPayload,
} from 'types/Checkout';

import { IInvoice } from 'components/organisms/AccountBilling/AccountBilling';
import { baseAPI } from './baseAPI';

export const checkoutAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		generateCheckout: builder.mutation<ICheckoutResponse, ICheckoutPayload>({
			query(body) {
				return {
					url: '/checkout/generate',
					method: 'POST',
					body,
				};
			},
		}),
		generateCustomCheckout: builder.mutation<
			ICheckoutResponse,
			ICustomCheckoutPayload
		>({
			query(body) {
				return {
					url: '/checkout/generate/custom',
					method: 'POST',
					body,
				};
			},
		}),
		successCheckout: builder.mutation<void, ICheckoutSuccessPayload>({
			query(body) {
				return {
					url: '/checkout/success',
					method: 'POST',
					body,
				};
			},
		}),
		getUserInvoices: builder.mutation<IInvoice[], void>({
			query() {
				return {
					url: '/checkout/invoices',
					method: 'GET',
				};
			},
		}),
	}),
});

export const {
	useGenerateCheckoutMutation,
	useSuccessCheckoutMutation,
	useGenerateCustomCheckoutMutation,
	useGetUserInvoicesMutation,
} = checkoutAPI;
