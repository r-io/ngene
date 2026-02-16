/**
 * A set of functions called "actions" for `invoice update`
 */

export default {
	updateBillingAddress: async (ctx) => {
		const { username, id } = ctx.state.user;

		const { line1, line2, country, postal_code, state, city } =
			ctx.request.body;

		if (!username) {
			return ctx.send({ message: 'User not found' }, 404);
		}

		const updatedAddress = await strapi.db
			.query('user.billing-address')
			.create({
				data: {
					line1: line1,
					line2: line2,
					country: country,
					state: state,
					postal_code: postal_code,
					city: city,
					suburb: '',
				},
			});

		const entry = await strapi.db
			.query('plugin::users-permissions.user')
			.update({
				where: { id },
				data: {
					populate: { billingAddress: true },
					billingAddress: updatedAddress.id,
				},
			});

		return ctx.send(entry);
	},
	getBillingAddress: async (ctx) => {
		const { username, billingAddress, id } = ctx.state.user;

		if (!username) {
			return ctx.send({ message: 'User not found' }, 404);
		}

		const response = await strapi.entityService.findOne(
			'plugin::users-permissions.user',
			id,
			{ populate: { billingAddress: true } }
		);

		return ctx.send(response.billingAddress);
	},
};
