/**
 * faq controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::faq.faq', ({ strapi }) => ({
	async find() {
		const faqs = await strapi.db.query('api::faq.faq').findMany({
			select: ['id', 'question', 'answer'],
		});

		return faqs;
	},
}));
