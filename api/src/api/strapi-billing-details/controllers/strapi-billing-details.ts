/**
 * A set of functions called "actions" for `invoice update`
 */

export default {
	updateBillingDetails: async (ctx) => {
		const { username, id } = ctx.state.user;

		const { business_name, business_number, purchasing_as_business } =
			ctx.request.body;

		if (!username) {
			return ctx.send({ message: 'User not found' }, 404);
		}

		const updatedDetails = await strapi.db
			.query('user.billing-details')
			.create({
				data: {
					business_name: business_name,
					business_number: business_number,
					purchasing_as_business: purchasing_as_business,
				},
			});

		const entry = await strapi.db
			.query('plugin::users-permissions.user')
			.update({
				where: { id },
				data: {
					populate: { billingDetails: true },
					billingDetails: updatedDetails.id,
				},
			});

		return ctx.send(entry);
	},
	getBillingDetails: async (ctx) => {
		const { username, billingDetails, id } = ctx.state.user;

		if (!username) {
			return ctx.send({ message: 'User not found' }, 404);
		}

		const response = await strapi.entityService.findOne(
			'plugin::users-permissions.user',
			id,
			{ populate: { billingDetails: true } }
		);

		return ctx.send(response.billingDetails);
	},
};
