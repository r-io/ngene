module.exports = {
	routes: [
		{
			method: 'GET',
			path: '/experiment-result/:experimentResultId/property/:propertyId',
			handler: 'experiment-result.getProperty',
		},
	],
};
