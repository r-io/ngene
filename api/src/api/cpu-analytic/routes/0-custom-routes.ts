module.exports = {
	routes: [
		{
			method: 'GET',
			path: '/cpu-analytics/daily-update',
			handler: 'cpu-analytic.dailyUpdate',
		},
		{
			method: 'GET',
			path: '/cpu-analytics/list',
			handler: 'cpu-analytic.listByDate',
		},
	],
};
