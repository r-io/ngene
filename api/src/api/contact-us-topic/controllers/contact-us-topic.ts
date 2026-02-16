/**
 * contact-us-topic controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::contact-us-topic.contact-us-topic', ({ strapi }) => ({
	async find() {
		const topics = await strapi.db.query('api::contact-us-topic.contact-us-topic').findMany({
			select: ['id', 'topic'],
		});

		return topics;
	},
	async contactUsQuery(ctx) {
		const {
			firstName,
			email,
			subject,
			message,
			topic,
		} = ctx.request.body;

		try {
			await strapi
				?.service('api::notification.notification') // @ts-ignore
				?.sendContactUsEmail({
					firstName,
					email,
					subject,
					message,
					topic
				});
			
				await strapi
				?.service('api::notification.notification') // @ts-ignore
				?.sendContactUsClientEmail({
					firstName,
					email,
					subject,
					message,
					topic
				});

			return ctx.send(200);
		} catch (error) {
			strapi.log.error(error);
			return ctx.send(
				{
					error: {
						...error,
						message: 'There has been an error trying to invite user',
					},
				},
				500
			);
		}
	}
}));
