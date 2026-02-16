export default {
	routes: [
		{
			method: 'POST',
			path: '/checkout/generate',
			handler: 'checkout.generate',
		},
		{
			method: 'POST',
			path: '/checkout/generate/custom',
			handler: 'checkout.generateCustom',
		},
		{
			method: 'POST',
			path: '/checkout/success',
			handler: 'checkout.success',
		},
		{
			method: 'GET',
			path: '/checkout/cron-task',
			handler: 'checkout.checkForExpiringBasicLicenses',
		},
		{
			method: 'GET',
			path: '/checkout/invoices',
			handler: 'checkout.getUserInvoices',
		},
	],
};
