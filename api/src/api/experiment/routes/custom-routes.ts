module.exports = {
	routes: [
		{
			method: 'GET',
			path: '/experiments/:id/latest-result',
			handler: 'experiment.latest',
		},
		{
			method: 'PUT',
			path: '/experiments/:id/favourite',
			handler: 'experiment.toggleFavourite',
		},
		{
			method: 'PUT',
			path: '/experiments/:id/rename',
			handler: 'experiment.rename',
		},
		{
			method: 'POST',
			path: '/experiments/:id/duplicate',
			handler: 'experiment.duplicate',
		},
		{
			method: 'GET',
			path: '/experiments/active-searches',
			handler: 'experiment.activeSearches',
		},
		{
			method: 'PUT',
			path: '/experiments/:id/update-setting',
			handler: 'experiment.updateSetting',
		},
		{
			method: 'PUT',
			path: '/experiments/:id/add-runner',
			handler: 'experiment.addRunner',
		},
		{
			method: 'GET',
			path: '/experiments/:id/load-setting',
			handler: 'experiment.loadSetting',
		},
		{
			method: 'POST',
			path: '/experiments/create-default',
			handler: 'experiment.createDefault',
		},
		{
			method: 'GET',
			path: '/experiments/folder/:id',
			handler: 'experiment.getExperimentNamesByFolderId',
		},
		{
			method: 'POST',
			path: '/experiment/move',
			handler: 'experiment.moveExperimentToNewFolder',
		},
	],
};
