export default {
	routes: [
		{
			method: 'POST',
			path: '/invoice-update/address',
			handler: 'invoice-update.updateBillingAddress',
		},
		{
			method: 'GET',
			path: '/invoice-update/address',
			handler: 'invoice-update.getBillingAddress',
		},
	],
};
