export default {
	routes: [
		{
			method: 'POST',
			path: '/invoice-update/business-details',
			handler: 'invoice-update-business-details.updateStripeBusinessDetails',
		},
		{
			method: 'POST',
			path: '/invoice-update/invoice-details/:id/notes',
			handler: 'invoice-update-business-details.updateStripeInvoiceNotes',
		},
		{
			method: 'GET',
			path: '/invoice-update/business-details',
			handler: 'invoice-update-business-details.getStripeBusinessDetails',
		},
		{
			method: 'GET',
			path: '/invoice-update/invoice-details/:id',
			handler: 'invoice-update-business-details.getStripeInvoice',
		},
		{
			method: 'GET',
			path: '/invoice-update/tax-rate/:id',
			handler: 'invoice-update-business-details.getStripeTaxRates',
		},
	],
};
