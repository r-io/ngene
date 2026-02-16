export default {
	routes: [
		{
			method: 'POST',
			path: '/invoice-update/billing-details',
			handler: 'strapi-billing-details.updateBillingDetails',
		},
		{
			method: 'GET',
			path: '/invoice-update/billing-details',
			handler: 'strapi-billing-details.getBillingDetails',
		},
	],
};
