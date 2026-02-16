/**
 * experiment-folder service
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreService(
	'api::experiment-folder.experiment-folder',
	() => ({
		async getFolderNamesByProjectId(projectId) {
			const experiments = await strapi.db
				.query('api::experiment-folder.experiment-folder')
				.findMany({
					select: ['id', 'name'],
					where: {
						project: projectId,
					},
				});

			return experiments;
		},
	})
);
