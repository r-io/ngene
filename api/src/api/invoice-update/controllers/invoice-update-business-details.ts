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
	getStripeInvoice: async (ctx) => {
		const { username } = ctx.state.user;

		const { id } = ctx.params;
		strapi.log.debug(ctx.params);

		if (!username) {
			return ctx.send({ message: 'User not found' }, 404);
		}
		strapi.log.debug('invoiceId');
		strapi.log.debug(id);
		const invoice = await stripe.invoices.retrieve(id);

		return ctx.send(invoice);
	},

	updateStripeInvoiceNotes: async (ctx) => {
		const { username } = ctx.state.user;

		const { id } = ctx.params;
		strapi.log.debug(ctx.params);
		const { invoiceId, description } = ctx.request.body;

		if (!username) {
			return ctx.send({ message: 'User not found' }, 404);
		}
		strapi.log.debug('invoiceId');
		strapi.log.debug(id);
		const invoice = await stripe.invoices.retrieve(id);

		// Given the specified invoice update it's metadata notes key value

		const response = await stripe.invoices.update(id, {
			metadata: {
				notes: description,
			},
		});
		strapi.log.debug(JSON.stringify(description));

		strapi.log.debug(JSON.stringify(response.metadata));

		return ctx.send(response);
	},

	getStripeTaxRates: async (ctx) => {
		const { username } = ctx.state.user;

		const { id } = ctx.params;
		strapi.log.debug(ctx.params);

		if (!username) {
			return ctx.send({ message: 'User not found' }, 404);
		}
		strapi.log.debug('taxRateID');
		strapi.log.debug(id);
		const taxRate = await stripe.taxRates.retrieve(id);

		return ctx.send(taxRate);
	},
	updateStripeBusinessDetails: async (ctx) => {
		const { username } = ctx.state.user;

		const { business_name, business_number, purchaseAsBusinesss } =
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

		// const taxIdType = customers.data[0].tax_ids[0].type;

		// Create a new tax id
		const response = await stripe.customers.createTaxId(customer.id, {
			type: null,
			value: business_number,
		});

		return ctx.send(response);
	},

	// Get the business details from stripe
	getStripeBusinessDetails: async (ctx) => {
		const { username, billingDetails, billingAddress } = ctx.state.user;

		if (!username) {
			return ctx.send({ message: 'User not found' }, 404);
		}

		const customers = await stripe.customers.list({
			email: username,
		});

		if (!customers.data.length) {
			return ctx.notFound('Customer not found');
		}

		try {
			const stripeTaxIdNumber = (
				await stripe.customers.listTaxIds(customers.data[0].id)
			).data[0].value;

			const businessIdNumber = stripeTaxIdNumber;
			const bussinessName = customers.data[0].name;
			const purchaseAsBusinesss = stripeTaxIdNumber != null;

			const response = {
				business_name: bussinessName,
				business_number: businessIdNumber,
				purchasing_as_business: purchaseAsBusinesss,
			};

			return ctx.send(response);
		} catch (e) {
			throw e;
		}
	},
};
