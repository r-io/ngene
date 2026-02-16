/**
 * A set of functions called "actions" for `checkout`
 */

import CrytpoJS from 'crypto-js';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_KEY, { apiVersion: '2025-02-24.acacia' });

export default {
	generate: async (ctx) => {
		// TODO: Encrypt the parameters
		try {
			const { priceId, quantity, email, school_name, accountExists } =
				ctx.request.body;

			const session = await stripe.checkout.sessions.create({
				payment_method_types: ['card'],
				line_items: [
					{
						price: priceId,
						quantity: quantity,
						adjustable_quantity: {
							enabled: true,
							minimum: 1,
							maximum: 10,
						},
					},
				],
				allow_promotion_codes: true,
				automatic_tax: {
					enabled: true,
				},
				customer_creation: 'if_required',
				invoice_creation: {
					enabled: true,
				},
				mode: 'payment',
				customer_email: email,
				success_url: `${
					process.env.FRONTEND_URL
				}/payment-success?priceId=${priceId}&sessionId={CHECKOUT_SESSION_ID}&schoolName=${school_name}&quantity=${quantity}${
					accountExists ? '&accountExists=true' : ''
				}`,
				cancel_url: `${process.env.FRONTEND_URL}/payment-error?priceId=${priceId}&quantity=${quantity}`,
				billing_address_collection: 'required',
				tax_id_collection: {
					enabled: true,
				},
				// TODO(Costas): ensure duration is also passed into this function and passed into the metadata
				// After this is done update the completePausedPurchase function to use this instead of the 
				// switch case.
				metadata:{
					school_name: school_name,
					price_id: priceId,
					quantity: quantity,
				}
			});
			ctx.send(
				{
					url: session.url,
				},
				200
			);
		} catch (error) {
			strapi.log.error(error);
			return ctx.send({ error }, 500);
		}
	},
	generateCustom: async (ctx) => {
		try {
			const {
				productName,
				price,
				email,
				quantity,
				duration,
				accountLicenseId,
				userlicenseId,
				description,
			} = ctx.request.body;
			const encodedAccountLicense = encodeURIComponent(
				CrytpoJS.AES.encrypt(
					accountLicenseId.toString(),
					process.env.STRIPE_KEY
				).toString()
			);
			const encodedUserLicense = encodeURIComponent(
				CrytpoJS.AES.encrypt(
					userlicenseId.toString(),
					process.env.STRIPE_KEY
				).toString()
			);
			const encodedDuration = encodeURIComponent(
				CrytpoJS.AES.encrypt(duration, process.env.STRIPE_KEY).toString()
			);

			const session = await stripe.checkout.sessions.create({
				payment_method_types: ['card'],
				line_items: [
					{
						price_data: {
							currency: 'usd',
							product_data: {
								name: productName,
								description: description || '',
							},
							unit_amount: price,
							tax_behavior: 'exclusive',
						},
						quantity: quantity,
					},
				],
				invoice_creation: {
					enabled: true, // Enables invoice creation
				},
				allow_promotion_codes: true,
				automatic_tax: {
					enabled: true,
				},
				mode: 'payment',
				customer_email: email,
				success_url: `${process.env.FRONTEND_URL}/update-success?&sessionId={CHECKOUT_SESSION_ID}&al=${encodedAccountLicense}&ul=${encodedUserLicense}&d=${encodedDuration}`,
				cancel_url: `${process.env.FRONTEND_URL}/payment-error`,
				customer_creation: 'if_required',
				billing_address_collection: 'required',
				tax_id_collection: {
					enabled: true,
				},
			});

			ctx.send(
				{
					url: session.url,
				},
				200
			);
		} catch (error) {
			strapi.log.error(error);
			return ctx.send({ error }, 500);
		}
	},
	success: async (ctx) => {
		try {
			const {
				sessionId,
				account_license_id,
				account_license,
				start_date,
				expiry_date,
				school_name,
				license_name,
				user_license,
				duration,
			} = ctx.request.body;

			const { id } = ctx.state.user;
			const session = await stripe.checkout.sessions.retrieve(sessionId, {
				expand: ['line_items'],
			});

			if (session.payment_status === 'paid' && session.payment_intent) {
				// Update the User License
				if (user_license) {
					const decoded_account_license = CrytpoJS.AES.decrypt(
						account_license,
						process.env.STRIPE_KEY
					).toString(CrytpoJS.enc.Utf8);

					const decoded_user_license = CrytpoJS.AES.decrypt(
						user_license,
						process.env.STRIPE_KEY
					).toString(CrytpoJS.enc.Utf8);

					const decoded_duration = CrytpoJS.AES.decrypt(
						duration,
						process.env.STRIPE_KEY
					).toString(CrytpoJS.enc.Utf8);

					const addedDays =
						decoded_duration === 'YEARLY_1'
							? 365
							: decoded_duration === 'YEARLY_3'
							? 365 * 3
							: 0;
					const userLicense = await strapi.db
						.query('api::user-license.user-license')
						.findOne({
							select: ['id', 'expiry_date'],
							where: {
								id: decoded_user_license,
							},
						});

					const timeDifference =
						new Date(userLicense.expiry_date).getTime() - new Date().getTime();
					const remainingDays = Math.floor(
						timeDifference / (1000 * 60 * 60 * 24)
					);

					const newExpiryDate = new Date();
					newExpiryDate.setDate(
						newExpiryDate.getDate() +
							addedDays +
							(remainingDays > 0 ? remainingDays : 0)
					);

					const updatedUserLicense = await strapi.db
						.query('api::user-license.user-license')
						.update({
							where: { id: decoded_user_license },
							data: {
								account_license: Number(decoded_account_license),
								expiry_date: newExpiryDate.toISOString().substring(0, 10),
							},
						});

					return ctx.send(
						{
							data: updatedUserLicense,
							status: 'ok',
						},
						200
					);
				}
				const today = new Date();
				const year = String(today.getFullYear()).slice(2, 4);
				// TODO (Costas): given we have the session, fetch the invoice and create the 
				// stripe-invoice entry
				// Also apply to complte paused payment
				const paymentIntentString = (session.payment_intent as string).slice(
					3,
					9
				); //remove 'pi_' from payment intent

				// Check if the current user has a license assigned.
				const user = await strapi.entityService.findOne('plugin::users-permissions.user', id, {
					populate: ['user_licenses_member'], // Optional: Populate related fields
				});

				// Create the user licenses
				for (
					let index = 0;
					index < session.line_items.data[0].quantity;
					index++
				) {
					const userLicense = await strapi.db.query('api::user-license.user-license').create({
						data: {
							account_license: account_license_id,
							start_date,
							expiry_date,
							license_number: `${year}-${paymentIntentString}-${
								index < 9 ? '0' + (index + 1) : index + 1
							}`,
							license_name,
							admin: id,
							school_name,
							payment_intent: session.payment_intent,
							// Assign the first license to the user if they do not have one
							member: (index===0 && (user.user_licenses_member===undefined || user.user_licenses_member===null))?id:null,
						},
					});


					const entryAlreadyExists = await strapi.entityService.findMany('api::stripe-invoice.stripe-invoice',
						{
							populate: {
								user_licenses: true,
							},
							filters: {
									payment_intent: session.payment_intent.toString(),
							}
						}
					);
					if(entryAlreadyExists[0]){
						// If it exist we just need to attatched this new user-license to the
						// existing invoice
						strapi.log.debug('Existing stripe invoice entry update with user_license');
						const updatedUserLicenses = entryAlreadyExists[0].user_licenses.map((l)=>l.id);
						updatedUserLicenses.push(userLicense.id);

						await strapi.entityService.update(
							'api::stripe-invoice.stripe-invoice',
							entryAlreadyExists[0].id,
							{
								data: {
									user_licenses: updatedUserLicenses,
								}
							}
						);
						continue;
					}
					strapi.log.debug('New stripe invoice entry created');
					// Since you have creted a user license create a stripe-invoice entry
					// Using the session fetch the invoice

					// IT turns out that the invoice is not a part of the session yet, likely because
					// it has not yet been created.
					// we will have to fetch it with a seperate call using the payment intent.

					const invoices = await stripe.invoices
								.list({
									customer: session.customer.toString(),
									limit: 1,
								});
					
					// It also looks like the invoice takes some time to generate so we will
					// have to update the details via a cron job
					// the job will check for any invoices that do not have a invoice url
					// fetch the invoice, update the url and the status of the invoice.
					// @ts-ignore
					await strapi.entityService.create('api::stripe-invoice.stripe-invoice',{
						data: {
							status: 'open',
							payment_intent:session.payment_intent.toString(),
							invoice_url:'',
							user_licenses:[userLicense.id],
						}
					});
				}

				// No longer send welcome email with new license details
				// Welcome email is sent on registration now and not on payment success this
				// is done via a lifecycle call.
				

				return ctx.send(
					{
						success: true,
					},
					200
				);
			}
		} catch (error) {
			strapi.log.error(error);
			return ctx.send({ error }, 500);
		}
	},
	checkForExpiringBasicLicenses: async (ctx) => {
		const startDateThreshold = new Date();
		startDateThreshold.setDate(startDateThreshold.getDate() - 23);
		try {
			//@ts-ignore
			const userLicenses = await strapi.db
				.query('api::user-license.user-license')
				.findMany({
					where: {
						account_license: {
							id: {
								$in: [1, 6],
							},
						},
					},
					select: ['id', 'start_date', 'expiry_date', 'license_number'],
					populate: {
						//@ts-ignore
						account_license: {
							select: ['id'],
						},
						admin: {
							select: ['id', 'email', 'firstName', 'lastName'],
						},
					},
				});

			// Process the selected user licenses
			userLicenses.forEach(async (license) => {
				const licenseDate = new Date(license.start_date);
				const isLicenseDueToExpire =
					startDateThreshold.getFullYear() === licenseDate.getFullYear() &&
					startDateThreshold.getMonth() + 1 === licenseDate.getMonth() + 1 &&
					startDateThreshold.getDate() === licenseDate.getDate();

				if (isLicenseDueToExpire) {
					const firstName = license.admin.firstName;
					const lastName = license.admin.lastName;
					const email = license.admin.email;
					try {
						await strapi
							?.service('api::notification.notification') // @ts-ignore
							?.sendLicenseAboutToExpireEmail({
								firstName,
								lastName,
								email,
							});
					} catch (error) {
						strapi.log.error(error);
					}
				}
			});
			return {
				userLicenses,
			};
		} catch (error) {
			strapi.log.error(error);
			return ctx.send({ error }, 500);
		}
	},
	getUserInvoices: async (ctx) => {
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
		const invoices = [];
		const promises = [];

		customers.data.forEach((customer) => {
			promises.push(
				stripe.invoices
					.list({
						customer: customer.id,
						limit: 1,
					})
					.then((invoice) => {
						invoices.push(invoice.data[0]);
					})
			);
		});

		await Promise.all(promises);

		return ctx.send(invoices);
	},
};
