/**
 * experiment controller
 */

import { factories } from '@strapi/strapi';

import { ExperimentResult } from '../../../../types';
import { Experiment_Plain } from '../content-types/experiment/experiment';

export default factories.createCoreController(
	'api::experiment.experiment',
	({ strapi }) => ({
		async create(ctx) {
			const { name, folderId } = ctx.request.body;

			try {
				const folderExperiments = await strapi
					.service('api::experiment.experiment')
					.getExperimentNamesByFolderId(folderId);

				if (
					folderExperiments?.filter(
						(experiment) => experiment.name.trim() === name.trim()
					).length
				) {
					return ctx.send(
						{ error: 'An experiment with that name already exists.' },
						500
					);
				}
				const experiment = await strapi.entityService.create(
					'api::experiment.experiment',
					{
						data: {
							name,
							script: '',
							folder: folderId,
						},
					}
				);
				ctx.send(experiment, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},

		async findOne(ctx) {
			const { id } = ctx.params;

			if (!id) {
				return ctx.send({ message: 'experiment not found' }, 404);
			}

			const experiment: Experiment_Plain = await strapi.entityService.findOne(
				'api::experiment.experiment',
				id,
				{
					fields: [
						'id',
						'name',
						'script',
						'favourite',
						'status',
						'evaluation',
						'invalidDesigns',
					],
					populate: {
						results: {
							fields: ['id', 'evaluation', 'efficiency', 'data', 'createdAt'],
							sort: 'evaluation',
						},
					},
				}
			);

			// We will not mask double handled results as we want to monitor if this
			// issue is still occurring and remove the root cause.
			// remove duplicate or double handling running script
			// const ids = [];
			// let lastEfficiency = -1;
			// experiment.results = experiment.results.filter((result) => {
			// 	if (ids.includes(result.evaluation)) {
			// 		return false;
			// 	} else {
			// 		if (result.efficiency > lastEfficiency && lastEfficiency > -1) {
			// 			return false;
			// 		}
			// 		lastEfficiency = result.efficiency;
			// 		ids.push(result.evaluation);
			// 		return true;
			// 	}
			// });

			const selectedProperties = [];
			experiment.results.forEach((experimentResult) => {
				const modelAverageProperty = experimentResult.data.PropertyResults.find(
					(propertyResult) => propertyResult.PropertyId === 'ModelAverage'
				);
				if (modelAverageProperty) {
					selectedProperties.push(modelAverageProperty);
				}
			});

			// get the model average property from s3
			await strapi
				.service('api::experiment-result.experiment-result')
				.loadProperties(selectedProperties);

			return experiment;
		},

		async delete(ctx) {
			const { id } = ctx.params;

			const experiments = await strapi.db
				.query('api::experiment.experiment')
				.findMany({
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
					where: {
						$or: [
							{
								id,
							},
							{
								parent: {
									id,
								},
							},
						],
					},
				});

			const experimentIds = experiments.map((experiment) => experiment.id);
			const experimentResultIds = experiments.reduce(
				(prev, experiment) => [
					...prev,
					...experiment.results.map((result) => result.id),
				],
				[]
			);
			const experimentLogIds = experiments.reduce(
				(prev, experiment) => [
					...prev,
					...experiment.logs.map((log) => log.id),
				],
				[]
			);

			await strapi.db
				.query('api::experiment-result.experiment-result')
				.deleteMany({
					where: {
						id: { $in: experimentResultIds },
					},
				});

			await strapi.db.query('api::log.log').deleteMany({
				where: {
					id: { $in: experimentLogIds },
				},
			});

			await strapi.db.query('api::experiment.experiment').deleteMany({
				where: { id: { $in: experimentIds } },
			});

			return experimentIds;
		},

		async latest(ctx) {
			try {
				const { id } = ctx.params;

				const experimentResult: { id: number; data: ExperimentResult } =
					await strapi.db
						.query('api::experiment-result.experiment-result')
						.findOne({
							select: ['id', 'data'],
							where: { experiment: id },
							orderBy: { evaluation: 'desc' },
						});

				if (!experimentResult) {
					return ctx.send({ error: 'Experiment result not found' }, 404);
				}

				// get default properties from s3
				await strapi
					.service('api::experiment-result.experiment-result')
					.loadProperties(
						experimentResult.data.PropertyResults.filter(
							(x) => x.IsDefaultProperty
						)
					);

				const projectId = await strapi
					.service('api::experiment.experiment')
					.getProjectIdFromExperiment(id);

				const { license } = await strapi
					.service('api::project.project')
					.getHighestAccountLicenseFromProject(projectId);

				if (license === 'Basic') {
					await strapi
						.service('api::experiment-result.experiment-result')
						.resultRedaction(experimentResult.data.PropertyResults);
				}

				return experimentResult;
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},

		async toggleFavourite(ctx) {
			const { id } = ctx.params;

			const experiment = await strapi.db
				.query('api::experiment.experiment')
				.findOne({
					select: ['id', 'favourite'],
					where: { id },
				});

			const favourite = !experiment.favourite;

			const result = await strapi.db
				.query('api::experiment.experiment')
				.update({
					where: { id },
					data: {
						favourite,
					},
				});

			return result;
		},

		async rename(ctx) {
			const { id } = ctx.params;

			const { name, folderId } = ctx.request.body;

			try {
				const folderExperiments = await strapi
					.service('api::experiment.experiment')
					.getExperimentNamesByFolderId(folderId);

				if (
					folderExperiments?.filter(
						(experiment) => experiment.name.trim() === name.trim()
					).length
				) {
					return ctx.send(
						{ error: 'An experiment with that name already exists.' },
						500
					);
				}
				const result = await strapi.db
					.query('api::experiment.experiment')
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

		async addRunner(ctx) {
			const { id } = ctx.params;

			const { name, folderId, userId } = ctx.request.body;

			strapi.log.info('Experiment runner id set');
			try {
				const result = await strapi.db
					.query('api::experiment.experiment')
					.update({
						where: { id },
						data: {
							users_permissions_user: userId,
						},
					});

				return result;
			} catch (error) {
				strapi.log.info('Error setting experiment runner');
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},

		async duplicate(ctx) {
			const { id } = ctx.params;
			const { folderId, name } = ctx.request.body;

			try {
				const folderExperiments = await strapi
					.service('api::experiment.experiment')
					.getExperimentNamesByFolderId(folderId);

				if (
					folderExperiments?.filter(
						(experiment) => experiment.name.trim() === name.trim()
					).length
				) {
					return ctx.send(
						{ error: 'An experiment with that name already exists.' },
						500
					);
				}

				const baseExperiment = await strapi.db
					.query('api::experiment.experiment')
					.findOne({
						select: ['id', 'script', 'type'],
						populate: {
							format: {
								// @ts-ignore
								select: ['attribute', 'description'],
								populate: {
									rows: {
										select: ['value', 'description'],
									},
								},
							},
							sort: {
								// @ts-ignore
								select: ['alternative', 'order', 'column'],
								populate: {
									rows: {
										select: ['attribute', 'order'],
									},
								},
							},
						},
						where: { id },
					});

				const experiment = await strapi.entityService.create(
					'api::experiment.experiment',
					{
						data: {
							name: name,
							script: baseExperiment.script,
							folder: folderId,
							type: baseExperiment.type,
							format: baseExperiment.format,
							sort: baseExperiment.sort,
						},
					}
				);

				if (baseExperiment.type === 'result') {
					const baseExperimentResult = await strapi.db
						.query('api::experiment-result.experiment-result')
						.findOne({
							select: ['id', 'data'],
							where: {
								experiment: {
									id: baseExperiment.id,
								},
							},
						});

					await strapi.entityService.create(
						'api::experiment-result.experiment-result',
						{
							data: {
								data: baseExperimentResult.data,
								experiment: experiment.id,
							},
						}
					);
				}

				return experiment;
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},

		async activeSearches(ctx) {
			const userId = ctx.state.user.id;
			const results = await strapi.db
				.query('api::experiment.experiment')
				.findMany({
					select: ['id', 'name', 'scriptStartTime', 'scriptEndTime'],
					populate: {
						// @ts-ignore
						folder: {
							select: ['id'],
							populate: {
								// @ts-ignore
								project: {
									select: ['id', 'name'],
								},
							},
						},
					},
					where: {
						scriptStartTime: {
							$notNull: true,
						},
						folder: {
							project: {
								users: {
									id: userId,
								},
							},
						},
					},
					orderBy: { scriptStartTime: 'desc' },
					limit: 20,
				});

			return ctx.send(results, 200);
		},

		async updateSetting(ctx) {
			const { id } = ctx.params;
			const { format, sort } = ctx.request.body;

			await strapi.entityService.update('api::experiment.experiment', id, {
				data: {
					format,
					sort,
				},
			});

			return ctx.send({ success: true }, 200);
		},

		async loadSetting(ctx) {
			const { id } = ctx.params;

			const experiment = await strapi.db
				.query('api::experiment.experiment')
				.findOne({
					select: ['id'],
					populate: {
						format: {
							// @ts-ignore
							select: ['attribute', 'description'],
							populate: {
								rows: {
									select: ['value', 'description'],
								},
							},
						},
						sort: {
							// @ts-ignore
							select: ['alternative', 'order', 'column'],
							populate: {
								rows: {
									select: ['attribute', 'order'],
								},
							},
						},
					},
					where: { id },
				});

			return ctx.send(
				{ format: experiment.format, sort: experiment.sort },
				200
			);
		},

		async createDefault(ctx) {
			const { projectId } = ctx.request.body;

			const folder = await strapi.entityService.create(
				'api::experiment-folder.experiment-folder',
				{
					data: {
						name: 'My Folder',
						project: projectId,
					},
				}
			);

			const experiment = await strapi.entityService.create(
				'api::experiment.experiment',
				{
					data: {
						name: 'My Design',
						script: '',
						folder: folder.id,
					},
				}
			);

			ctx.send(
				{
					folderId: folder.id,
					experimentId: experiment.id,
				},
				200
			);
		},

		async getExperimentNamesByFolderId(ctx) {
			const { id } = ctx.params;

			if (!id) {
				return ctx.send({ message: 'Folder not found' }, 404);
			}

			const experiments = await strapi
				.service('api::experiment.experiment')
				.getExperimentNamesByFolderId(id);

			return experiments;
		},

		async moveExperimentToNewFolder(ctx) {
			const { experimentId, folderId } = ctx.request.body;
			if (!experimentId) {
				return ctx.send({ message: 'Experiment not found' }, 404);
			}
			if (!folderId) {
				return ctx.send({ message: 'Folder not found' }, 404);
			}

			try {
				const experiment = await strapi
					.service('api::experiment.experiment')
					.update(experimentId, { data: { folder: folderId } });

				return ctx.send(experiment, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},
	})
);
