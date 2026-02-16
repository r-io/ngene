module.exports = {
	routes: [
		{
			method: 'POST',
			path: '/project/open',
			handler: 'project.openFile',
		},
		{
			method: 'GET',
			path: '/project/:projectId/experiment-status',
			handler: 'project.experimentStatus',
		},
		{
			method: 'PUT',
			path: '/project/:id/rename',
			handler: 'project.renameProject',
		},
		{
			method: 'POST',
			path: '/project/duplicate',
			handler: 'project.duplicate',
		},
	],
};
