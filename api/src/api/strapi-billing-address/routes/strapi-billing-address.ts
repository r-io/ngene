export default {
	routes: [
		{
			method: 'POST',
			path: '/invoice-update/billing-address',
			handler: 'strapi-billing-address.updateBillingAddress',
		},
		{
			method: 'GET',
			path: '/invoice-update/billing-address',
			handler: 'strapi-billing-address.getBillingAddress',
		},
	],
};
