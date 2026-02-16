/**
 * tutorial-video controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController(
	'api::tutorial-video.tutorial-video',
	({ strapi }) => ({
		async find(ctx) {
			try {
				const tutorialVideos = await strapi.db
					.query('api::tutorial-video.tutorial-video')
					.findMany();

				return ctx.send(tutorialVideos, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},
	})
);
