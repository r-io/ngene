/**
 * experiment-folder controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController(
	'api::experiment-folder.experiment-folder',
	({ strapi }) => ({
		async createFolder(ctx) {
			const { projectId, name } = ctx.request.body;
			try {
				const projectfolders = await strapi
					.service('api::experiment-folder.experiment-folder')
					.getFolderNamesByProjectId(projectId);

				if (
					projectfolders?.filter((folder) => folder.name.trim() === name.trim())
						.length
				) {
					return ctx.send(
						{ error: 'A folder with that name already exists.' },
						500
					);
				}
				const experimentFolder = await strapi.entityService.create(
					'api::experiment-folder.experiment-folder',
					{
						data: {
							name,
							project: projectId,
						},
					}
				);
				ctx.send(experimentFolder, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},
		async deleteFolder(ctx) {
			const { id } = ctx.params;
			try {
				const experimentFolder = await strapi.db
					.query('api::experiment-folder.experiment-folder')
					.findOne({
						select: ['id'],
						populate: {
							// @ts-ignore
							experiments: {
								select: ['id'],
								populate: {
									// @ts-ignore
									results: {
										select: ['id'],
									},
									logs: {
										select: ['id'],
									},
								},
							},
						},
						where: { id },
					});

				const experimentsIdToDelete = [];
				const resultIdsToDelete = [];
				const logIdsToDelete = [];
				experimentFolder &&
					experimentFolder.experiments.forEach((experiment) => {
						experimentsIdToDelete.push(experiment.id);
						experiment.results &&
							experiment.results.forEach((result) => {
								resultIdsToDelete.push(result.id);
							});
						experiment.logs &&
							experiment.logs.forEach((result) => {
								logIdsToDelete.push(result.id);
							});
					});

				resultIdsToDelete.length &&
					(await strapi.db
						.query('api::experiment-result.experiment-result')
						.deleteMany({
							where: {
								id: { $in: resultIdsToDelete },
							},
						}));

				logIdsToDelete.length &&
					(await strapi.db.query('api::log.log').deleteMany({
						where: {
							id: { $in: logIdsToDelete },
						},
					}));

				experimentsIdToDelete.length &&
					(await strapi.db.query('api::experiment.experiment').deleteMany({
						where: { id: { $in: experimentsIdToDelete } },
					}));

				experimentsIdToDelete &&
					(await strapi.db
						.query('api::experiment-folder.experiment-folder')
						.delete({
							where: { id },
						}));
				return ctx.send(experimentFolder, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},

		async renameFolder(ctx) {
			const { id } = ctx.params;
			const { name, projectId } = ctx.request.body;
			try {
				const projectfolders = await strapi
					.service('api::experiment-folder.experiment-folder')
					.getFolderNamesByProjectId(projectId);

				if (
					projectfolders?.filter((folder) => folder.name.trim() === name.trim())
						.length
				) {
					return ctx.send(
						{ error: 'A folder with that name already exists.' },
						500
					);
				}
				const result = await strapi.db
					.query('api::experiment-folder.experiment-folder')
					.update({
						where: { id },
						data: {
							name,
						},
					});

				return result;
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},
	})
);
