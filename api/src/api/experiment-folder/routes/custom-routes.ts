module.exports = {
	routes: [
		{
			method: 'POST',
			path: '/experiment-folder/:id/create-folder',
			handler: 'experiment-folder.createFolder',
		},
		{
			method: 'PUT',
			path: '/experiment-folder/:id/rename-folder',
			handler: 'experiment-folder.renameFolder',
		},
		{
			method: 'DELETE',
			path: '/experiment-folder/:id',
			handler: 'experiment-folder.deleteFolder',
		},
	],
};
