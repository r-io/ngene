/**
 * user-license controller
 */

import crypto from 'crypto';

import { factories } from '@strapi/strapi';
import bcrypt from 'bcryptjs';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_KEY, { apiVersion: '2025-02-24.acacia' });

const mapPriceId = async (priceId: string) => {
	const license = { name: '', duration: 0, account_license: '',stripe_price_id:'' };

	// Fetch all the account-license entries which have a 'stripe_price_id'
	const accountLicenses = await strapi.entityService.findMany(
		'api::account-license.account-license',
		{	
			filters: {
				stripe_price_id: {$notNull:true},
			},
		}
	);

	// Filter the licenses to the 8 available options.
	const standardLicenses = accountLicenses!.filter((e)=>(e.account === 'Regular'));

	const regularStandardLicenseOneYear = standardLicenses!.filter((e)=>(e.license === 'Standard' && e.period === 'YEARLY_1'))[0];
	const regularStandardLicenseThreeYears = standardLicenses!.filter((e)=>(e.license === 'Standard' && e.period === 'YEARLY_3'))[0];
	const regularAdvancedLicenseOneYear = standardLicenses!.filter((e)=>(e.license === 'Advanced' && e.period === 'YEARLY_1'))[0];
	const regularAdvancedLicenseThreeYears = standardLicenses!.filter((e)=>(e.license === 'Advanced' && e.period === 'YEARLY_3'))[0];

	const academicLicenses = accountLicenses!.filter((e)=>(e.account === 'Academic'));

	const academicStandardLicenseOneYear = academicLicenses!.filter((e)=>(e.license === 'Standard' && e.period === 'YEARLY_1'))[0];
	const academicStandardLicenseThreeYears = academicLicenses!.filter((e)=>(e.license === 'Standard' && e.period === 'YEARLY_3'))[0];
	const academicAdvancedLicenseOneYear = academicLicenses!.filter((e)=>(e.license === 'Advanced' && e.period === 'YEARLY_1'))[0];
	const academicAdvancedLicenseThreeYears = academicLicenses!.filter((e)=>(e.license === 'Advanced' && e.period === 'YEARLY_3'))[0];

	if (process.env.STRIPE_PRICE_IDS !== undefined) {
		const priceIds = process.env.STRIPE_PRICE_IDS.split(',');

		// Stripe price ID's no longer mapped to an account-license entry via the
		// account-license id which changes per environment, instead they will be mapped
		// via the stripe_price_id which is set in strapi.

		switch (priceId) {
			// Regular Licenses (The standard option in the frontend)
			case regularStandardLicenseOneYear.stripe_price_id:
				license['name'] = 'Regular';
				license['duration'] = regularStandardLicenseOneYear.duration_in_days;
				license['account_license'] = regularStandardLicenseOneYear.id.toString();
				license['stripe_price_id']= regularStandardLicenseOneYear.stripe_price_id;
				break;
			case regularStandardLicenseThreeYears.stripe_price_id:
				license['name'] = 'Regular';
				license['duration'] = regularStandardLicenseThreeYears.duration_in_days;
				license['account_license'] = regularStandardLicenseThreeYears.id.toString();
				license['stripe_price_id']= regularStandardLicenseThreeYears.stripe_price_id;
				break;
			case regularAdvancedLicenseOneYear.stripe_price_id:
				license['name'] = 'Regular';
				license['duration'] = regularAdvancedLicenseOneYear.duration_in_days;
				license['account_license'] = regularAdvancedLicenseOneYear.id.toString();
				license['stripe_price_id']= regularAdvancedLicenseOneYear.stripe_price_id;
				break;
			case regularAdvancedLicenseThreeYears.stripe_price_id:
				license['name'] = 'Regular';
				license['duration'] = regularAdvancedLicenseThreeYears.duration_in_days;
				license['account_license'] = regularAdvancedLicenseThreeYears.id.toString();
				license['stripe_price_id']= regularAdvancedLicenseThreeYears.stripe_price_id;
				break;

			// Academic Licenses (Under the academic license tab in the frontend)
			case academicStandardLicenseOneYear.stripe_price_id:
				license['name'] = 'Academic';
				license['duration'] = academicStandardLicenseOneYear.duration_in_days;
				license['account_license'] =academicStandardLicenseOneYear.id.toString();
				license['stripe_price_id']=academicStandardLicenseOneYear.stripe_price_id;
				break;
			case academicStandardLicenseThreeYears.stripe_price_id:
				license['name'] = 'Academic';
				license['duration'] = academicStandardLicenseThreeYears.duration_in_days;
				license['account_license'] = academicStandardLicenseThreeYears.id.toString();
				license['stripe_price_id']=academicStandardLicenseThreeYears.stripe_price_id;
				break;
			case academicAdvancedLicenseOneYear.stripe_price_id:
				license['name'] = 'Academic';
				license['duration'] = academicAdvancedLicenseOneYear.duration_in_days;
				license['account_license'] = academicAdvancedLicenseOneYear.id.toString();
				license['stripe_price_id']=academicAdvancedLicenseOneYear.stripe_price_id;
				break;
			case academicAdvancedLicenseThreeYears.stripe_price_id:
				license['name'] = 'Academic';
				license['duration'] = academicAdvancedLicenseThreeYears.duration_in_days;
				license['account_license'] = academicAdvancedLicenseThreeYears.id.toString();
				license['stripe_price_id']=academicAdvancedLicenseThreeYears.stripe_price_id;
				break;
			// Classroom Licenses are not assigned via stripe purchases.
			default:
				strapi.log.error('No matching price id found');
		}
	}
	return license;
};

export default factories.createCoreController(
	'api::user-license.user-license',
	({ strapi }) => ({
		async find(ctx) {
			const { id } = ctx.state.user;
			if (!id) {
				return ctx.send({ message: 'User not found' }, 404);
			}

			try {
				const user = await strapi.db
					.query('plugin::users-permissions.user')
					.findOne({
						select: ['id', 'email', 'firstName', 'lastName'],
						where: {
							id,
						},
						populate: {
							//@ts-ignore
							user_licenses_admin: {
								select: [
									'license_number',
									'license_name',
									'start_date',
									'expiry_date',
								],
								populate: {
									//@ts-ignore
									account_license: {
										select: ['account', 'license', 'period'],
									},
									admin: {
										select: [
											'id',
											'email',
											'firstName',
											'lastName',
											'confirmed',
										],
									},
									member: {
										select: [
											'id',
											'email',
											'firstName',
											'lastName',
											'confirmed',
										],
									},
									pending_confirmation_user: {
										select: ['id', 'email', 'firstName', 'lastName'],
									},
								},
							},
							//@ts-ignore
							user_licenses_member: {
								select: [
									'license_number',
									'license_name',
									'start_date',
									'expiry_date',
								],
								populate: {
									//@ts-ignore
									account_license: {
										select: ['account', 'license', 'period'],
									},
									admin: {
										select: ['email', 'firstName', 'lastName'],
									},
									member: {
										select: ['email', 'firstName', 'lastName'],
									},
								},
							},
						},
					});

				return ctx.send(user, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},
		async leaveTeam(ctx) {
			const { userLicenseId } = ctx.request.body;
			if (!userLicenseId) {
				return ctx.send({ message: 'License not found' }, 404);
			}
			try {
				const updatedUserLicense = await strapi.entityService.update(
					'api::user-license.user-license',
					userLicenseId,
					{
						data: { member: null },
					}
				);

				return updatedUserLicense;
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},
		async getMemberByEmail(ctx) {
			const { email } = ctx.request.body;
			if (!email) {
				return ctx.send({ message: 'User not found' }, 404);
			}

			try {
				const user = await strapi.db
					.query('plugin::users-permissions.user')
					.findOne({
						select: ['id', 'email', 'first_name', 'last_name'],
						where: {
							email,
						},
						populate: {
							//@ts-ignore
							user_licenses_member: {
								select: ['id'],
							},
							user_licenses_admin: {
								select: ['id'],
							},
						},
					});
				return ctx.send(user, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},
		async inviteUser(ctx) {
			const { user } = ctx.state;

			const {
				firstName,
				lastName,
				email,
				username,
				isCreatedByAdmin,
				userLicenseId,
			} = ctx.request.body;

			const uuid = crypto.randomUUID();
			try {
				let adminUser;
				let existingUser;
				let newUser;

				if (user.email === email) {
					adminUser = await strapi.db
						.query('plugin::users-permissions.user')
						.update({
							where: {
								email,
							},
							data: {
								user_licenses_member: userLicenseId,
							},
						})
						.then(
							await strapi.db.query('api::user-license.user-license').update({
								where: {
									id: userLicenseId,
								},
								data: {
									status: 'active',
								},
							})
						);
				} else {
					existingUser = await strapi.db
						.query('plugin::users-permissions.user')
						.update({
							where: {
								email,
							},
							data: {
								pending_confirmation_license: userLicenseId,
								confirmationToken: uuid,
							},
						})
						.then(
							await strapi.db.query('api::user-license.user-license').update({
								where: {
									id: userLicenseId,
								},
								data: {
									status: 'active',
								},
							})
						);
					if (existingUser) {
						const encodedEmail = encodeURIComponent(email);

						const url = `${process.env.FRONTEND_URL}/license-confirmation?email=${encodedEmail}&code=${uuid}`;

						await strapi
							?.service('api::notification.notification') // @ts-ignore
							?.sendUpdateLicenseInviteEmail({
								firstName,
								email,
								adminFirstName: user.firstName,
								adminLastName: user.lastName,
								confirmationURL: url,
							});
					} else {
						newUser = await strapi.db
							.query('plugin::users-permissions.user')
							.create({
								data: {
									firstName,
									lastName,
									email,
									username,
									isCreatedByAdmin,
									active: 0,
									user_licenses_member: userLicenseId,
								},
							})
							.then(
								await strapi.db.query('api::user-license.user-license').update({
									where: {
										id: userLicenseId,
									},
									data: {
										status: 'active',
									},
								})
							);
					}
				}
				const updatedUserLicense = await strapi.db
					.query('api::user-license.user-license')
					.findOne({
						where: {
							id: userLicenseId,
						},
					});

				const userToReturn = adminUser
					? adminUser
					: existingUser
					? existingUser
					: newUser;

				return ctx.send(
					{
						id: userToReturn.id,
						licenseId: userLicenseId,
						firstName: userToReturn.firstName,
						lastName: userToReturn.lastName,
						confirmed: userToReturn.confirmed,
						email: userToReturn.email,
						license_number: updatedUserLicense.license_number,
						expiry_date: updatedUserLicense.expiry_date,
						account_license: updatedUserLicense.account_license,
					},
					200
				);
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
		},
		async removeUser(ctx) {
			const { id: adminId } = ctx.state.user;
			const { id, licenseId } = ctx.request.body;
			if (!licenseId) {
				return ctx.send({ message: 'License not found' }, 404);
			}
			try {
				const userLicense = await strapi.db
					.query('api::user-license.user-license')
					.findOne({
						where: {
							id: licenseId,
						},
						populate: {
							//@ts-ignore
							member: {
								select: ['id'],
							},
							admin: {
								select: ['id'],
							},
							pending_confirmation_user: {
								select: ['id'],
							},
						},
					});

				if (userLicense.admin.id !== adminId) {
					return ctx.send({ message: 'Not allowed' }, 403);
				}

				if (!userLicense.member && !userLicense.pending_confirmation_user) {
					return ctx.send({ message: 'Member not found' }, 404);
				}

				if (userLicense.member) {
					const updatedUserLicense = await strapi.entityService.update(
						'api::user-license.user-license',
						licenseId,
						{
							data: {
								member: null,
								status: 'unassigned',
							},
						}
					);

					return updatedUserLicense;
				}
				if (userLicense.pending_confirmation_user) {
					await strapi.db.query('plugin::users-permissions.user').update({
						data: {
							confirmationToken: '',
						},
						where: {
							id: id,
						},
					});

					const updatedUserLicense = await strapi.entityService.update(
						'api::user-license.user-license',
						licenseId,
						{
							data: { pending_confirmation_user: null },
						}
					);

					return updatedUserLicense;
				}
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},
		async createLicense(ctx) {
			const {
				account_license,
				start_date,
				expiry_date,
				school_name,
				license_name,
			} = ctx.request.body;
			const { id } = ctx.state.user;

			try {
				const user = await strapi.db
					.query('plugin::users-permissions.user')
					.findOne({
						select: [
							'id',
							'confirmed',
							'email',
							'firstName',
							'lastName',
							'confirmationToken',
						],
						where: { id },
						populate: {
							//@ts-ignore
							user_licenses_member: {
								select: ['id', 'expiry_date'],
								populate: {
									account_license: {
										select: ['id', 'license'],
									},
								},
							},
							user_licenses_admin: {
								select: ['id', 'license_number'],
							},
						},
					});

				if (user.user_licenses_admin.length) {
					return ctx.send(
						{ error: 'User is not allowed to get a Basic license' },
						500
					);
				}

				if (user.user_licenses_member) {
					if (user.user_licenses_member?.account_license?.license === 'Basic') {
						if (new Date(user.user_licenses_member?.expiry_date) < new Date()) {
							return ctx.send({ error: 'User Basic license has expired' }, 500);
						} else {
							return ctx.send(
								{ error: 'User has an existing Basic license' },
								500
							);
						}
					}
				}

				const today = new Date();
				const year = String(today.getFullYear()).slice(2, 4);
				const uuid = crypto.randomUUID();

				const userLicense = await strapi.db
					.query('api::user-license.user-license')
					.create({
						data: {
							account_license,
							start_date,
							expiry_date,
							license_number: `${year}-${uuid.slice(0, 6)}-01`,
							license_name,
							admin: id,
							school_name,
							// Automatically assign the trial license to the user
							member: id,
						},
					});

				//send welcome email with new license details
				// TODO(costas): verify that this is no longer needed as we trigger the wekcome email
				// to confirm the account in the lifecycle of the user-permissions plugin under exceptions
				// if (user && !user.confirmed) {
				// 	const encodedEmail = encodeURIComponent(user.email);
				// 	const url = `${process.env.FRONTEND_URL}/confirm-account?email=${encodedEmail}&token=${user.confirmationToken}`;

				// 	await strapi
				// 		?.service('api::notification.notification') // @ts-ignore
				// 		?.sendNewSingleLicenseEmail({
				// 			firstName: user.firstName,
				// 			email: user.email,
				// 			confirmationURL: url,
				// 		});
				// }

				return userLicense;
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},
		// Returns a list of license with prices.
		async getPrices(ctx) {
			
			try {
				const accountLicenses = await strapi.entityService.findMany(
					'api::account-license.account-license',
					{	
						filters: {
							stripe_price_id: {$notNull:true},
						},
					}
				);
				if(accountLicenses.length===0){
					ctx.send({'message':'No license prices found'}, 500);
				}
				ctx.send(accountLicenses,200);

			}catch(err){
				strapi.log.error('Error while fetching prices.');
				strapi.log.error(err);
				ctx.send('Error while fetching prices');
			}
		},

		async createTestUsersAndLicenses(ctx) {
			const {
				users,
				firstName,
				lastName,
				license_number,
				license_name,
				licenseDuration,
				account_license,
			} = ctx.request.body;
			try {
				const today = new Date();
				const expiryDate = new Date(today);
				expiryDate.setDate(today.getDate() + licenseDuration);

				users.forEach(async (u, index) => {
					const hashedPassword = await bcrypt.hash(u.password, 10);
					const user = await strapi.db
						.query('plugin::users-permissions.user')
						.create({
							data: {
								firstName: `${firstName}-${index + 1}`,
								lastName: `${lastName}-${index + 1}`,
								email: u.email,
								username: u.email,
								role: 1,
								provider: 'local',
								password: hashedPassword,
							},
						});
					if (user) {
						await strapi.db.query('plugin::users-permissions.user').update({
							data: {
								confirmationToken: '',
								active: 1,
								confirmed: 1,
							},
							where: {
								id: user.id,
							},
						});
						const license = await strapi.db
							.query('api::user-license.user-license')
							.create({
								data: {
									account_license,
									start_date: today,
									expiry_date: expiryDate,
									license_number: `${license_number}-${index + 1}`,
									license_name: `${license_name}-${index + 1}`,
									admin: user.id,
									member: user.id,
								},
							});
					}
				});

				return ctx.send(200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},

		async createFreeUserLicense(ctx) {
			const {
				account_license,
				start_date,
				expiry_date,
				school_name,
				license_name,
				assign_to,
				first_name,
				last_name,
				number_of_licenses,
				comment,
				period,
			} = ctx.request.body;
			const { id } = ctx.state.user;

			try{
				// Check if the admin we are creating free licenses for already
				// exists or not.
				const existingUser = await strapi.db
				.query('plugin::users-permissions.user')
				.findOne({
					where: {
						email: assign_to,
					}
				});

				const role = await strapi.db.query('plugin::users-permissions.role').findOne({
					where: { name: 'Admin' }, // Replace with the actual role type or ID you need
				});

				// If the user does not exist we need to create a temporary user
				if(!existingUser){
					const newUser = await strapi.db
					.query('plugin::users-permissions.user')
					.create({
						data: {
							fistaname: first_name,
							lastname: last_name,
							email:assign_to,
							username:assign_to,
							isCreatedByAdmin:true,
							active: 0,
							role: role.id,
						},
					});
				}
			}catch (e){
				strapi.log.error('Error settign up new user with free license');
				strapi.log.error(e);
			}


			try {
				const user = await strapi.db
					.query('plugin::users-permissions.user')
					.findOne({
						select: [
							'id',
							'confirmed',
							'email',
							'firstName',
							'lastName',
							'confirmationToken',
						],
						where: { id },
						populate: {
							//@ts-ignore
							user_licenses_member: {
								select: ['id', 'expiry_date'],
								populate: {
									account_license: {
										select: ['id', 'license'],
									},
								},
							},
							user_licenses_admin: {
								select: ['id', 'license_number'],
							},
							role: true
						},
					});

				if (user.role.name !== 'Admin') {
					return ctx.send(
						{ error: 'Only admins can create free licenses' },
						500
					);
				}

				const today = new Date();
				const year = String(today.getFullYear()).slice(2, 4);
				const uuid = crypto.randomUUID();

				const assignTo = await strapi.db
					.query('plugin::users-permissions.user')
					.findOne({
						select: ['id', 'email', 'first_name', 'last_name'],
						where: {
							email: assign_to,
						},
						populate: {
							//@ts-ignore
							user_licenses_member: {
								select: ['id'],
							},
							user_licenses_admin: {
								select: ['id'],
							},
						},
					});

				if (!assignTo) {
					return ctx.send(
						{ error: `No admin exists with email ${assign_to}` },
						500
					);
				}

				const account_license_capitalized =
					account_license.charAt(0).toUpperCase() + account_license.slice(1);
				const license_capitalized =
					license_name.charAt(0).toUpperCase() + license_name.slice(1);

				// Find matching the account license
				let accountLicense = await strapi.db
					.query('api::account-license.account-license')
					.findOne({
						where: {
							account: account_license_capitalized,
							license: license_capitalized,
							period: period.toUpperCase(),
						},
					});

				if (!accountLicense || accountLicense.length === 0) {
					accountLicense = await strapi.db
						.query('api::account-license.account-license')
						.create({
							data: {
								account: account_license_capitalized,
								license: license_capitalized,
								period: period.toUpperCase(),
							},
						});
				}

				let expiry_date_from_license_period = new Date();
				switch (period.toUpperCase()) {
					case 'WEEKLY_1':
						expiry_date_from_license_period.setDate(
							expiry_date_from_license_period.getDate() + 7
						);
						break;
					case 'WEEKLY_2':
						expiry_date_from_license_period.setDate(
							expiry_date_from_license_period.getDate() + 14
						);
						break;
					case 'MONTHLY_1':
						expiry_date_from_license_period.setMonth(
							expiry_date_from_license_period.getMonth() + 1
						);
						break;
					case 'MONTHLY_2':
						expiry_date_from_license_period.setMonth(
							expiry_date_from_license_period.getMonth() + 2
						);
						break;
					case 'MONTHLY_3':
						expiry_date_from_license_period.setMonth(
							expiry_date_from_license_period.getMonth() + 3
						);
						break;
					case 'MONTHLY_6':
						expiry_date_from_license_period.setMonth(
							expiry_date_from_license_period.getMonth() + 6
						);
						break;
					case 'YEARLY_1':
						expiry_date_from_license_period.setFullYear(
							expiry_date_from_license_period.getFullYear() + 1
						);
						break;
					case 'YEARLY_3':
						expiry_date_from_license_period.setFullYear(
							expiry_date_from_license_period.getFullYear() + 3
						);
						break;
				}

				// Create the users licenses
				for (let i = 0; i < number_of_licenses; i++) {
					const userLicense = await strapi.db
						.query('api::user-license.user-license')
						.create({
							data: {
								account_license: accountLicense.id,
								start_date,
								expiry_date: expiry_date_from_license_period,
								license_number: `${year}-${uuid.slice(0, 6)}-${i}`,
								license_name,
								// The email provided determines who is admin of these licenses
								admin: assignTo,
								school_name,
								// member: assignTo,
								comment,
							},
						});
				}
				//send welcome email with new license details
				if (user && !user.confirmed) {
					const encodedEmail = encodeURIComponent(user.email);
					const url = `${process.env.FRONTEND_URL}/confirm-account?email=${encodedEmail}&token=${user.confirmationToken}`;

					await strapi
						?.service('api::notification.notification') // @ts-ignore
						?.sendNewSingleLicenseEmail({
							firstName: user.firstName,
							email: user.email,
							confirmationURL: url,
						});
				}

				return true;
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},

		// Only fetches stripe-invoices where there is no invoice_url in the user-license entry.
		async resyncStripeInvoices(ctx) {
			try{
				strapi.log.debug('Triggered stripe invoice update');
				// Fetch any missing stripe invoices
				await strapi.service('api::stripe-invoice.stripe-invoice').syncAllStripeInvoices();
				// Update the status of the invoices if they are missing url links
				await strapi.service('api::stripe-invoice.stripe-invoice').updateStripeInvoices();
			}catch (e){
				strapi.log.error('Stripe invoice resync failed');
				strapi.log.error(e);
			}
			ctx.send(
				{
					message: 'Sync completed', 
				},200);
		},

		async refreshInvoiceUrl(ctx) {
			try {
				const { id } = ctx.params;
				
				if (!id) {
					return ctx.badRequest('Invoice ID is required');
				}

				const result = await strapi.service('api::stripe-invoice.stripe-invoice').refreshInvoiceUrl(id);
				
				return ctx.send({
					success: true,
					data: result
				}, 200);
			} catch (error) {
				strapi.log.error('Error refreshing invoice URL:');
				strapi.log.error(error);
				return ctx.badRequest(error.message);
			}
		},

		// Checks if the user with a given email has made a purchase in stripe but has
		// not been assigend a license. If this is the case then the user is assigned appropriate
		// licenses.
		async resyncStripePurchases(ctx) {
			try {
				await this.completePausedPurchase(ctx);
			} catch (e) {
				strapi.log.error('resync failed');
				strapi.log.error(e);
			}
			ctx.send(
				{
					message: 'Refresh completed',
				},
				200
			);
		},

		// Checks if the user with a given email has made a purchase in stripe but has
		// not been assigend a license. If this is the case then the user is assigned appropriate
		// licenses.
		async completePausedPurchase(ctx) {
			try {
				// 1. Check if there is a stripe customer for this user.
				const { email } = ctx.request.body;

				// Only 1 customer exists per email
				const customers = await stripe.customers.list({
					email: email,
				});

				const customer: Stripe.Customer = customers.data[0];

				// If the customer does not exist in stripe they have never made a purchase.
				if (!customer) {
					return ctx.send({ message: 'No stripe user found' }, 200);
				}

				// IF a customer does exist in stripe.
				// 2. Check if the customer has an purchase.
				const customerInvoices = await stripe.invoices.list({
					customer: customer.id,
				});

				const user = await strapi.db
					.query('plugin::users-permissions.user')
					.findOne({
						select: ['id', 'email'],
						where: {
							email: email,
						},
						populate: {
							//@ts-ignore
							user_licenses_admin: {
								select: ['id', 'license_number'],
							},
						},
					});

				// For each purchase the custoemr has made check if the payment intent exists in a strapi user_license.
				for (const invoice of customerInvoices.data) {
					const matchingUserLicense = await strapi.db
						.query('api::user-license.user-license')
						.findOne({
							where: {
								payment_intent: invoice.payment_intent,
							},
						});

					if (matchingUserLicense) {
						// If there is a matching user_license for the payment intent of this invoice
						// proceed to the users next invoice.
						continue;
					}
					// If we do not find a match then the user has a payment that was not assigned
					// to a user-license.

					// In which case we can return the priceId and the frontend should navigate them
					// to the payment-success page at which point the existing code should be able to
					// complete the license creation.
					const session = await stripe.checkout.sessions.list({
						customer: customer.id,
						payment_intent: invoice.payment_intent.toString(),
					});

					// Since we have the session we should be able to assign it
					if (session.data[0].payment_status === 'paid') {
						// convert the price id to a relevant license
						const priceMap = await mapPriceId(invoice.lines.data[0].price.id);

						const licenseWithoutPaymentIntent = await strapi.db
							.query('api::user-license.user-license')
							.findOne({
								populate: {
									account_license: true,
								},
								where: {
									member: invoice.customer_email,
								},
							});

						const user_license = licenseWithoutPaymentIntent;
						// const account_license = licenseWithoutPaymentIntent.account_license;
						// IF the user license entry exists
						if (user_license) {
							strapi.log.error(
								'Unexpected user_license with no payment_intent: ' +
									user_license.license_number
							);
							throw 'error';
						}

						// Create an assign a license
						const today = new Date();
						const year = String(today.getFullYear()).slice(2, 4);
						const paymentIntentString = (
							invoice.payment_intent as string
						).slice(3, 9); //remove 'pi_' from payment intent

						// Create the user licenses linking to the correct account_license
						const expiryDate = new Date();
						expiryDate.setDate(expiryDate.getDate() + priceMap.duration);

						const metadata = session.data[0].metadata;

						for (
							let index = 0;
							index < invoice.lines.data[0].quantity;
							index++
						) {
							// Use entityService because db.query will not care about if the field is
							// unique or not
							const userLicense = await strapi.entityService.create(
								'api::user-license.user-license',
								{
									data: {
										account_license: priceMap.account_license,
										start_date: today,
										expiry_date: expiryDate,
										license_number: `${year}-${paymentIntentString}-${
											index < 9 ? '0' + (index + 1) : index + 1
										}`,
										license_name: priceMap.name,
										admin: user,
										school_name: metadata.school_name,
										payment_intent: session.data[0].payment_intent.toString(),
										// Do not set the licence as active by default after creating it.
										// The user is set as admin of it not user.
										// member: index === 0 ? user : null,
									},
								}
							);

							const entryAlreadyExists = await strapi.entityService.findMany(
								'api::stripe-invoice.stripe-invoice',
								{
									populate: {
										user_licenses: true,
									},
									filters: {
										payment_intent: invoice.payment_intent.toString(),
									},
								}
							);

							// only create the entry if it dosn't already exist in stripe-invoice
							// as thre is 1 invoice for multiple user-licenses
							if (entryAlreadyExists[0]) {
								// If it exist we just need to attatched this new user-license to the
								// existing invoice
								const updatedUserLicenses =
									entryAlreadyExists[0].user_licenses.map((l) => l.id);
								updatedUserLicenses.push(userLicense.id);
								await strapi.entityService.update(
									'api::stripe-invoice.stripe-invoice',
									entryAlreadyExists[0].id,
									{
										data: {
											user_licenses: updatedUserLicenses,
										},
									}
								);

								continue;
							}

							// Since you have creted a user license create a stripe-invoice entry
							// @ts-ignore
							await strapi.entityService.create(
								'api::stripe-invoice.stripe-invoice',
								{
									data: {
										status: invoice.status,
										payment_intent: invoice.payment_intent.toString(),
										invoice_url: invoice.hosted_invoice_url,
										user_licenses: [userLicense.id],
									},
								}
							);
						}
						// The licenses should now be attatched to the user.
					}

					ctx.send(
						{
							message: 'Unassigned purchase found and assigned',
						},
						200
					);
				}

				customerInvoices.data[0].payment_intent;
			} catch (error) {
				strapi.log.error('Failed complete paused purchase');
				strapi.log.error(error);
			}
		},
	})
);
