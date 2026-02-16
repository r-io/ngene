/**
 * A set of functions called "actions" for `invoice update`
 */

import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_KEY, { apiVersion: '2025-02-24.acacia' });

export default {
	regenerateInvoices: async (ctx) => {
		// TODO(Costas): implement regenerate invoices api calls
		return ctx.notFound('Implementation not found');
	},
	updateBillingAddress: async (ctx) => {
		const { username } = ctx.state.user;

		const { line1, line2, country, postal_code, state, city } =
			ctx.request.body;

		if (!username) {
			return ctx.send({ message: 'User not found' }, 404);
		}

		const customers = await stripe.customers.list({
			email: username,
		});

		if (!customers.data.length) {
			return ctx.notFound('Customer not found');
		}

		const customer = customers.data[0];

		const response = await stripe.customers.update(customer.id, {
			address: {
				line1: line1,
				line2: line2,
				country: country,
				state: state,
				postal_code: postal_code,
				city: city,
			},
		});

		return ctx.send(response);
	},
	getBillingAddress: async (ctx) => {
		const { username } = ctx.state.user;

		if (!username) {
			return ctx.send({ message: 'User not found' }, 404);
		}

		const customers = await stripe.customers.list({
			email: username,
		});

		if (!customers.data.length) {
			return ctx.notFound('Customer not found');
		}

		const addressObj = customers.data[0].address;

		return ctx.send(addressObj);
	},
};
