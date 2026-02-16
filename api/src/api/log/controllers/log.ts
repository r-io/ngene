/**
 * log controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::log.log', ({ strapi }) => ({
	async evaluation(ctx) {
		const { evaluation, invalidDesign, experiment } = ctx.request.body?.data;

		strapi.service('api::socket.socket').socketEmit(
			'update-evaluation',
			{ evaluation, invalidDesign },
			{
				room: `experiment-${experiment}`,
			}
		);
		const exp = await strapi.entityService.findOne(
			'api::experiment.experiment',
			experiment,
			{
				fields: ['evaluation', 'invalidDesigns'],
			}
		);
		const entry = await strapi.entityService.update(
			'api::experiment.experiment',
			experiment,
			{
				data: {
					evaluation: evaluation || exp.evaluation,
					invalidDesigns: invalidDesign || exp.invalidDesigns,
				},
			}
		);

		return entry;
	},
	async find(ctx) {
		const { experiment } = ctx.request.query;

		if (!experiment) {
			return ctx.send({ message: 'experiment required' }, 404);
		}

		const logs = await strapi.db.query('api::log.log').findMany({
			select: ['id', 'data', 'type', 'createdAt'],
			where: {
				experiment,
				data: {
					$notContainsi: '<html>',
				},
			},
			orderBy: { id: 'desc' },
			limit: 100,
		});

		return logs.reverse();
	},
}));
