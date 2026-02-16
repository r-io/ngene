module.exports = {
	routes: [
		{
			method: 'POST',
			path: '/demo-projects/duplicate',
			handler: 'demo-project.duplicate',
		},
		{
			method: 'POST',
			path: '/demo-projects/duplicate-project',
			handler: 'demo-project.duplicateproject',
		},
		{
			method: 'POST',
			path: '/demo-projects/get-demo-projects',
			handler: 'demo-project.getDemoProjects',
		},
		{
			method: 'POST',
			path: '/demo-projects/make-demo',
			handler: 'demo-project.markAsDemoProject',
		},
	],
};
