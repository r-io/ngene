/**
 * experiment-result controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController(
	'api::experiment-result.experiment-result',
	({ strapi }) => ({
		async create(ctx) {
			const { data } = ctx.request.body;
			const experimentResult = await strapi.entityService.create(
				'api::experiment-result.experiment-result',
				{
					data,
				}
			);
			return experimentResult;
		},

		async findOne(ctx) {
			const { id } = ctx.params;

			if (!id) {
				return ctx.send({ message: 'invalid experiment id' }, 400);
			}

			const experimentResult = await strapi.db
				.query('api::experiment-result.experiment-result')
				.findOne({
					select: ['id', 'data'],
					populate: {
						// @ts-ignore
						experiment: {
							select: ['id'],
						},
					},
					where: { id },
				});

			if (!experimentResult) {
				return ctx.send({ message: 'experiment result not found' }, 404);
			}

			const experimentId = experimentResult.experiment.id;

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
				.getProjectIdFromExperiment(experimentId);

			const { license } = await strapi
				.service('api::project.project')
				.getHighestAccountLicenseFromProject(projectId);

			if (license === 'Basic') {
				await strapi
					.service('api::experiment-result.experiment-result')
					.resultRedaction(experimentResult.data.PropertyResults);
			}

			return experimentResult;
		},

		async getProperty(ctx) {
			const { experimentResultId, propertyId } = ctx.params;

			const experimentResult = await strapi.db
				.query('api::experiment-result.experiment-result')
				.findOne({
					select: ['id', 'data'],
					populate: {
						// @ts-ignore
						experiment: {
							select: ['id'],
						},
					},
					where: { id: experimentResultId },
				});

			if (!experimentResult) {
				return ctx.send({ message: 'experiment result not found' }, 404);
			}

			const experimentId = experimentResult.experiment.id;

			const result = await strapi
				.service('api::experiment-result.experiment-result')
				.getProperty(
					experimentResult.data.PropertyResults.find(
						(x) => x.Id === Number(propertyId)
					)
				);

			const projectId = await strapi
				.service('api::experiment.experiment')
				.getProjectIdFromExperiment(experimentId);

			const { license } = await strapi
				.service('api::project.project')
				.getHighestAccountLicenseFromProject(projectId);

			if (license === 'Basic') {
				await strapi
					.service('api::experiment-result.experiment-result')
					.resultRedaction([result]);
			}

			return result;
		},
	})
);
