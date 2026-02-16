/**
 * cpu-analytic controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController(
	'api::cpu-analytic.cpu-analytic',
	({ strapi }) => ({
		async dailyUpdate(ctx) {
			const result = await strapi
				.service('api::cpu-analytic.cpu-analytic')
				.updateCpuAnalytics();
			return ctx.send(result, 200);
		},

		async listByDate(ctx) {
			const { startDate, endDate } = ctx.request.query;

			const updatedStartDate = new Date(startDate);
			updatedStartDate.setHours(0, 0, 0, 0);

			const updatedEndDate = new Date(
				new Date(endDate).getTime() + 24 * 60 * 60 * 1000
			);
			updatedEndDate.setHours(0, 0, 0, 0);

			return await strapi.db.query('api::cpu-analytic.cpu-analytic').findMany({
				filters: {
					date: {
						$gte: updatedStartDate,
						$lt: updatedEndDate,
					},
				},
				orderBy: {
					date: 'asc',
				},
			});
		},
	})
);
