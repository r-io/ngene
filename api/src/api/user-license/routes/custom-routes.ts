module.exports = {
	routes: [
		{
			method: 'POST',
			path: '/user-license/leave-team',
			handler: 'user-license.leaveTeam',
		},
		{
			method: 'POST',
			path: '/user-license/member',
			handler: 'user-license.getMemberByEmail',
		},
		{
			method: 'POST',
			path: '/user-license/invite-user',
			handler: 'user-license.inviteUser',
		},
		{
			method: 'POST',
			path: '/user-license/remove-user',
			handler: 'user-license.removeUser',
		},
		{
			method: 'POST',
			path: '/user-license/create-license',
			handler: 'user-license.createLicense',
		},
		{
			method: 'GET',
			path: '/license-prices',
			handler: 'user-license.getPrices',
		},
		{
			method: 'POST',
			path: '/user-license/create-test-user-licenses',
			handler: 'user-license.createTestUsersAndLicenses',
		},
		{
			method: 'POST',
			path: '/user-license/create-free-user-license',
			handler: 'user-license.createFreeUserLicense',
		},
		{
			method: 'POST',
			path: '/user-license/complete-paused-purchase',
			handler: 'user-license.completePausedPurchase',
		},
		{
			method: 'POST',
			path: '/user-license/resync-purchases',
			handler: 'user-license.resyncStripePurchases',
		},
		{
			method: 'POST',
			path: '/user-license/resync-invoices',
			handler: 'user-license.resyncStripeInvoices',
		},
		{
			method: 'PUT',
			path: '/user-license/refresh-invoice/:id',
			handler: 'user-license.refreshInvoiceUrl',
		},
	],
};
