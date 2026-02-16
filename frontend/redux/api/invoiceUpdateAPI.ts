import {
	IBillingAddress,
	IBillingDetails,
	IInvoiceNotes,
	IInvoiceRequest,
	ITaxRateRequest,
} from 'types/Auth';
import {
	IStripeCustomer,
	IStripeCustomerAddress,
	IStripeCustomerUpdateAddressPayload,
} from 'types/StripeCustomer';
import { IStripeInvoice, IStripeTaxRate } from 'types/StripeInvoice';
import { baseAPI } from './baseAPI';

export const invoiceUpdateAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		// Address
		getBillingAddress: builder.mutation<IBillingAddress, void>({
			query() {
				return {
					url: '/invoice-update/billing-address',
					method: 'GET',
				};
			},
		}),
		updateBillingAddress: builder.mutation<IBillingAddress, IBillingAddress>({
			query(body) {
				return {
					url: '/invoice-update/billing-address',
					method: 'POST',
					body,
				};
			},
		}),
		getUserAddress: builder.mutation<IStripeCustomerAddress, void>({
			query() {
				return {
					url: '/invoice-update/address',
					method: 'GET',
				};
			},
		}),
		updateUserAddress: builder.mutation<
			IStripeCustomer,
			IStripeCustomerUpdateAddressPayload
		>({
			query(body) {
				return {
					url: '/invoice-update/address',
					method: 'POST',
					body,
				};
			},
		}),

		// Billing details - stripe
		getBusinessDetails: builder.mutation<IBillingDetails, void>({
			query(body) {
				return {
					url: '/invoice-update/business-details',
					method: 'GET',
				};
			},
		}),
		updateBusinessDetails: builder.mutation<IBillingDetails, IBillingDetails>({
			query(body) {
				return {
					url: '/invoice-update/business-details',
					method: 'POST',
					body,
				};
			},
		}),

		updateInvoiceNotesDetails: builder.mutation<IInvoiceNotes, IInvoiceNotes>({
			query(body) {
				return {
					url: `/invoice-update/invoice-details/${body.invoiceId}/notes`,
					method: 'POST',
					body,
				};
			},
		}),

		getInvoiceDetails: builder.mutation<IStripeInvoice, IInvoiceRequest>({
			query(id) {
				return {
					url: `/invoice-update/invoice-details/${id.id}`,
					method: 'GET',
				};
			},
		}),

		// Billing detials - strapi
		getBillingDetails: builder.mutation<IBillingDetails, void>({
			query(body) {
				return {
					url: '/invoice-update/billing-details',
					method: 'GET',
				};
			},
		}),
		updateBillingDetails: builder.mutation<IBillingDetails, IBillingDetails>({
			query(body) {
				return {
					url: '/invoice-update/billing-details',
					method: 'POST',
					body,
				};
			},
		}),

		getTaxRateDetails: builder.mutation<IStripeTaxRate, ITaxRateRequest>({
			query(id) {
				return {
					url: `/invoice-update/tax-rate/${id.id}`,
					method: 'GET',
				};
			},
		}),
	}),
});

export const {
	useGetUserAddressMutation,
	useUpdateUserAddressMutation,
	useGetBillingAddressMutation,
	useUpdateBillingAddressMutation,
	// Stripe
	useGetBusinessDetailsMutation,
	useUpdateBusinessDetailsMutation,
	useGetInvoiceDetailsMutation,
	useGetTaxRateDetailsMutation,
	useUpdateInvoiceNotesDetailsMutation,

	// Strapi
	useGetBillingDetailsMutation,
	useUpdateBillingDetailsMutation,
} = invoiceUpdateAPI;
