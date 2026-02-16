export default {
	routes: [
		{
			method: 'POST',
			path: '/analytics/licenses',
			handler: 'analytics.generateUserLicensesReport',
		},
		{
			method: 'POST',
			path: '/analytics/free-licenses',
			handler: 'analytics.generateFreeUserLicensesReport',
		},
		{
			method: 'POST',
			path: '/analytics/users',
			handler: 'analytics.generateUsersReport',
		},
		{
			method: 'POST',
			path: '/analytics/calculate-usage',
			handler: 'analytics.calculateCpuUsage',
		},
	],
};
