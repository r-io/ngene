/**
 * A set of functions called "actions" for `invoice update`
 */

import Stripe from 'stripe';

import { updateCpuHours } from '../../../../config/functions/cpu-hours-helper';

const stripe = new Stripe(process.env.STRIPE_KEY, {
	apiVersion: '2025-02-24.acacia',
});

export default {
	// Get the user license details to be used to populate the admin panel
	generateUserLicensesReport: async (ctx) => {
		try {
			const { username } = ctx.state.user;
			const {
				searchString,
				searchCreatedAt,
				searchFirstName,
				searchLastName,
				searchEmail,
				searchAdminEmail,
				searchInstitution,
				searchLicenseName,
				searchTier,
				searchDuration,
				searchID,
				searchExpiryDate,
				searchStatus,
				searchInvoice,

				sortByCreatedAt,
				sortByFirstName,
				sortByLastName,
				sortByEmail,
				sortByAdminEmail,
				sortByInstitution,
				sortByLicenseName,
				sortByTier,
				sortByDuration,
				sortByID,
				sortByExpiryDate,
				sortByStatus,
				sortByInvoice,
			} = ctx.request.body;

			if (!username) {
				return ctx.send({ message: 'User not found' }, 404);
			}

			// Search all overrides individual searches
			let updatedCreatedAt = searchCreatedAt;
			let updatedFirstName = searchFirstName;
			let updatedLastName = searchLastName;
			let updatedEmail = searchEmail;
			let updatedAdminEmail = searchAdminEmail;
			let updatedInstitution = searchInstitution;
			let updatedLicenseName = searchLicenseName;
			let updatedTier = searchTier;
			let updatedDuration = searchDuration;
			let updatedID = searchID;
			let updatedExpiryDate = searchExpiryDate;
			let updatedStatus = searchStatus;
			let updatedInvoice = searchInvoice;

			if (searchString !== '') {
				updatedCreatedAt = searchString;
				updatedFirstName = searchString;
				updatedLastName = searchString;
				updatedEmail = searchString;
				updatedAdminEmail = searchString;
				updatedInstitution = searchString;
				updatedLicenseName = searchString;
				updatedTier = searchString;
				updatedDuration = searchString;
				updatedID = searchString;
				updatedExpiryDate = searchString;
				updatedStatus = searchString;
				updatedInvoice = searchString;
			}

			let licenses;
			if (
				searchString == '' ||
				searchString === undefined ||
				searchString === null
			) {
				const filterOptions: any = [];

				if (searchCreatedAt != '') {
					filterOptions.push({
						start_date: { $contains: searchCreatedAt },
					});
				}

				if (searchLicenseName != '') {
					filterOptions.push({
						account_license: { account: { $contains: searchLicenseName } },
					});
				}

				if (searchInstitution != '') {
					filterOptions.push({
						school_name: { $contains: searchInstitution },
					});
				}
				if (searchExpiryDate != '') {
					filterOptions.push({
						expiry_date: { $contains: searchExpiryDate },
					});
				}

				if (searchID != '') {
					filterOptions.push({
						license_number: { $contains: searchID },
					});
				}

				if (searchTier != '') {
					filterOptions.push({
						account_license: { license: { $contains: searchTier } },
					});
				}

				if (searchDuration != '') {
					filterOptions.push({
						account_license: { period: { $contains: searchDuration } },
					});
				}

				if (searchLastName != '') {
					filterOptions.push({
						member: { lastName: { $contains: searchLastName } },
					});
				}

				if (searchFirstName != '') {
					filterOptions.push({
						member: { firstName: { $contains: searchFirstName } },
					});
				}

				if (searchEmail != '') {
					filterOptions.push({
						member: { email: { $contains: searchEmail } },
					});
				}

				if (searchAdminEmail != '') {
					filterOptions.push({
						admin: { email: { $contains: searchAdminEmail } },
					});
				}

				if (searchStatus != '') {
					filterOptions.push({
						status: { $contains: searchStatus },
					});
				}

				if (searchInvoice != '') {
					filterOptions.push({
						stripe_invoice: { status: { $contains: searchInvoice } },
					});
				}

				licenses = await strapi.entityService.findMany(
					'api::user-license.user-license',
					{
						populate: {
							admin: true,
							account_license: true,
							member: true,
							stripe_invoice: true,
						},
						filters: {
							$and: filterOptions,
						},
						sort: [
							// First level boolean decides which field priority sort
							// Second level decides asc/desc option
							sortByExpiryDate != null
								? { expiry_date: sortByExpiryDate ? 'asc' : 'desc' }
								: {},
							{
								member:
									sortByFirstName != null
										? {
												firstName: sortByFirstName ? 'asc' : 'desc',
										  }
										: sortByLastName != null
										? { lastName: sortByLastName ? 'asc' : 'desc' }
										: sortByEmail != null
										? { email: sortByEmail ? 'asc' : 'desc' }
										: {},
							},
							sortByAdminEmail != null
								? { admin: { email: sortByAdminEmail ? 'asc' : 'desc' } }
								: {},
							{
								stripe_invoice:
									sortByInvoice != null
										? {
												status: sortByInvoice ? 'asc' : 'desc',
										  }
										: {},
							},
							sortByTier != null
								? { account_license: { license: sortByTier ? 'asc' : 'desc' } }
								: sortByDuration != null
								? {
										account_license: {
											period: sortByDuration ? 'asc' : 'desc',
										},
								  }
								: {},
							sortByID != null ? { id: sortByID ? 'asc' : 'desc' } : {},
							sortByCreatedAt != null
								? { createdAt: sortByCreatedAt ? 'asc' : 'desc' }
								: {},
							sortByLicenseName != null
								? {
										account_license: {
											account: sortByLicenseName ? 'asc' : 'desc',
										},
								  }
								: {},
							sortByInstitution != null
								? { school_name: sortByInstitution ? 'asc' : 'desc' }
								: {},
							sortByStatus != null
								? { status: sortByStatus ? 'asc' : 'desc' }
								: {},
						],
					}
				);
			} else {
				licenses = await strapi.entityService.findMany(
					'api::user-license.user-license',
					{
						populate: {
							admin: true,
							account_license: true,
							member: true,
							stripe_invoice: true,
						},
						filters: {
							$or: [
								{ id: { $contains: updatedID } },
								{ start_date: { $contains: updatedCreatedAt } },
								{ school_name: { $contains: updatedInstitution } },
								{ expiry_date: { $contains: updatedExpiryDate } },
								{
									member: {
										firstName: { $contains: updatedFirstName },
									},
								},
								{
									member: {
										lastName: { $contains: updatedLastName },
									},
								},
								{
									member: {
										email: { $contains: updatedEmail },
									},
								},
								{
									admin: {
										email: { $contains: updatedAdminEmail },
									},
								},
								{
									account_license: {
										period: { $contains: updatedDuration },
									},
								},
								{
									account_license: {
										account: { $contains: updatedLicenseName },
									},
								},
								{
									account_license: {
										license: { $contains: updatedTier },
									},
								},
								{ license_number: { $contains: updatedID } },
								{ status: { $contains: updatedStatus } },
								{ stripe_invoice: { status: { $contains: updatedInvoice } } },
							],
						},
						sort: [
							// First level boolean decides which field priority sort
							// Second level decides asc/desc option
							sortByExpiryDate != null
								? { expiry_date: sortByExpiryDate ? 'asc' : 'desc' }
								: {},
							{
								member:
									sortByFirstName != null
										? {
												firstName: sortByFirstName ? 'asc' : 'desc',
										  }
										: sortByLastName != null
										? { lastName: sortByLastName ? 'asc' : 'desc' }
										: sortByEmail != null
										? { email: sortByEmail ? 'asc' : 'desc' }
										: {},
							},
							sortByAdminEmail != null
								? { admin: { email: sortByAdminEmail ? 'asc' : 'desc' } }
								: {},
							{
								stripe_invoice:
									sortByInvoice != null
										? {
												status: sortByInvoice ? 'asc' : 'desc',
										  }
										: {},
							},
							sortByTier != null
								? { account_license: { license: sortByTier ? 'asc' : 'desc' } }
								: sortByDuration != null
								? {
										account_license: {
											period: sortByDuration ? 'asc' : 'desc',
										},
								  }
								: {},
							sortByID != null ? { id: sortByID ? 'asc' : 'desc' } : {},
							sortByCreatedAt != null
								? { createdAt: false ? 'asc' : 'desc' }
								: {},
							sortByLicenseName != null
								? {
										account_license: {
											account: sortByLicenseName ? 'asc' : 'desc',
										},
								  }
								: {},
							sortByInstitution != null
								? { school_name: sortByInstitution ? 'asc' : 'desc' }
								: {},
							sortByStatus != null
								? { status: sortByStatus ? 'asc' : 'desc' }
								: {},
						],
					}
				);
			}

			await Promise.all(licenses);
			const invoices = [];
			const promises = [];
			const firstPromises = [];

			const customers = [];

			// TODO(Costas): stripe api calls are rate limited causing errors and making this endpoint
			// not return responses. In order to fix this we will later create local copies of invoice
			// details. As a quick fix stripe information will be left out until the solution is implemented.
			// try {
			// 	licenses.forEach(async (license) => {
			// 		if (license.member != null)
			// 			firstPromises.push(
			// 				stripe.customers
			// 					.list({
			// 						email: license.member.email,
			// 					})
			// 					.then((customer) => customers.push(customer))
			// 			);
			// 	});
			// } catch (e) {
			// 	strapi.log.debug(e);
			// }

			// await Promise.all(firstPromises);

			// For each customer get all the invoices
			// if (customers.length > 0) {
			// 	customers.forEach((customer) => {
			// 		promises.push(
			// 			stripe.invoices
			// 				.list({
			// 					customer: customer.id,
			// 					limit: 1,
			// 				})
			// 				.then((invoice) => {
			// 					invoices.push(invoice.data[0]);
			// 				})
			// 		);
			// 	});
			// }

			await Promise.all(promises);

			// Combine the licenses and invoices into a single response
			const combinedResult = licenses.map((license, index) => {
				return {
					license: license,
					invoice: invoices[index],
				};
			});

			return ctx.send(combinedResult);
		} catch (e) {
			strapi.log.debug(e);
		}
	},

	generateUsersReport: async (ctx) => {
		try {
			const { username } = ctx.state.user;
			const {
				searchString,
				searchAssignedAt,
				searchFirstName,
				searchLastName,
				searchEmail,
				searchLicenseName,
				searchID,
				searchExpiryDate,
				searchCpuWeek,
				searchCpuMonth,
				searchCpuYear,

				sortByAssignedAt,
				sortByFirstName,
				sortByLastName,
				sortByEmail,
				sortByLicenseName,
				sortByID,
				sortByExpiryDate,
				sortByCpuWeek,
				sortByCpuMonth,
				sortByCpuYear,
			} = ctx.request.body;

			if (!username) {
				return ctx.send({ message: 'User not found' }, 404);
			}

			// Search all overrides individual searchCpuWeek
			let updatedAssignedAt = searchAssignedAt;
			let updatedFirstName = searchFirstName;
			let updatedLastName = searchLastName;
			let updatedEmail = searchEmail;
			let updatedLicenseName = searchLicenseName;
			let updatedID = searchID;
			let updatedExpiryDate = searchExpiryDate;
			let updatedCpuWeek = searchCpuWeek;
			let updatedCpuMonth = searchCpuMonth;
			let updatedCpuYear = searchCpuYear;

			if (searchString !== '') {
				updatedAssignedAt = searchString;
				updatedFirstName = searchString;
				updatedLastName = searchString;
				updatedEmail = searchString;
				updatedLicenseName = searchString;
				updatedID = searchString;
				updatedExpiryDate = searchString;
				updatedCpuWeek = searchString;
				updatedCpuMonth = searchString;
				updatedCpuYear = searchString;
			}

			let users;

			if (
				searchString == '' ||
				searchString === undefined ||
				searchString === null
			) {
				const filterOptions: any = [];

				if (searchFirstName != '') {
					filterOptions.push({ firstName: { $contains: searchFirstName } });
				}

				if (searchLastName != '') {
					filterOptions.push({ lastName: { $contains: searchLastName } });
				}

				if (searchEmail != '') {
					filterOptions.push({ email: { $contains: searchEmail } });
				}

				if (searchAssignedAt != '') {
					filterOptions.push({
						user_licenses_member: {
							start_date: { $contains: searchAssignedAt },
						},
					});
				}

				if (searchLicenseName != '') {
					filterOptions.push({
						user_licenses_member: {
							license_name: { $contains: searchLicenseName },
						},
					});
				}

				if (searchID != '') {
					filterOptions.push({
						user_licenses_member: { license_number: { $contains: searchID } },
					});
				}

				users = await strapi.entityService.findMany(
					'plugin::users-permissions.user',
					{
						populate: {
							user_licenses_admin: true,
							user_licenses_member: true,
							user_analytic: true,
						},
						filters: {
							$and: filterOptions,
						},
						sort: [
							sortByAssignedAt != null
								? {
										user_licenses_member: {
											start_date: sortByAssignedAt ? 'asc' : 'desc',
										},
								  }
								: {},

							sortByFirstName != null
								? { firstName: sortByFirstName ? 'asc' : 'desc' }
								: sortByLastName != null
								? { lastName: sortByLastName ? 'asc' : 'desc' }
								: sortByEmail != null
								? { email: sortByEmail ? 'asc' : 'desc' }
								: {},

							sortByID != null ? { id: sortByID ? 'asc' : 'desc' } : {},

							sortByLicenseName != null
								? {
										user_licenses_member: {
											license_name: sortByLicenseName ? 'asc' : 'desc',
										},
								  }
								: {},

							sortByCpuWeek != null
								? {
										user_analytic: {
											cpu_week_hours: sortByCpuWeek ? 'asc' : 'desc',
										},
								  }
								: {},
							sortByCpuMonth != null
								? {
										user_analytic: {
											cpu_month_hours: sortByCpuMonth ? 'asc' : 'desc',
										},
								  }
								: {},
							sortByCpuYear != null
								? {
										user_analytic: {
											cpu_year_hours: sortByCpuYear ? 'asc' : 'desc',
										},
								  }
								: {},
						],
					}
				);
			} else {
				users = await strapi.entityService.findMany(
					'plugin::users-permissions.user',
					{
						populate: {
							user_licenses_admin: true,
							user_licenses_member: true,
							user_analytic: true,
						},
						filters: {
							$or: [
								{ firstName: { $contains: updatedFirstName } },
								{ lastName: { $contains: updatedLastName } },
								{ email: { $contains: updatedEmail } },
								{
									user_licenses_member: {
										start_date: { $contains: updatedAssignedAt },
									},
								},
								{
									user_licenses_member: {
										license_number: { $contains: updatedID },
									},
								},
								{
									user_licenses_member: {
										license_name: { $contains: updatedLicenseName },
									},
								},
							],
						},
						sort: [
							sortByAssignedAt != null
								? {
										user_licenses_member: {
											start_date: sortByAssignedAt ? 'asc' : 'desc',
										},
								  }
								: {},

							sortByFirstName != null
								? { firstName: sortByFirstName ? 'asc' : 'desc' }
								: sortByLastName != null
								? { lastName: sortByLastName ? 'asc' : 'desc' }
								: sortByEmail != null
								? { email: sortByEmail ? 'asc' : 'desc' }
								: {},

							sortByID != null ? { id: sortByID ? 'asc' : 'desc' } : {},

							sortByLicenseName != null
								? {
										user_licenses_member: {
											license_name: sortByLicenseName ? 'asc' : 'desc',
										},
								  }
								: {},
						],
					}
				);
			}

			// Combine the licenses and invoices into a single response
			const combinedResult = users.map((user, index) => {
				return {
					user: user,
					// invoice: invoices[index],
				};
			});

			return ctx.send(combinedResult);
		} catch (e) {
			strapi.log.debug(e);
		}
	},

	// Get the free user license details to be used to populate the admin panel
	generateFreeUserLicensesReport: async (ctx) => {
		try {
			const { username } = ctx.state.user;
			const {
				searchString,
				searchCreatedAt,
				searchFirstName,
				searchLastName,
				searchEmail,
				searchInstitution,
				searchLicenseName,
				searchTier,
				searchDuration,
				searchID,
				searchExpiryDate,
				searchComment,

				sortByCreatedAt,
				sortByFirstName,
				sortByLastName,
				sortByEmail,
				sortByInstitution,
				sortByLicenseName,
				sortByTier,
				sortByDuration,
				sortByID,
				sortByExpiryDate,
				sortByComment,
			} = ctx.request.body;

			if (!username) {
				return ctx.send({ message: 'User not found' }, 404);
			}

			// Search all overrides individual searches
			let updatedCreatedAt = searchCreatedAt;
			let updatedFirstName = searchFirstName;
			let updatedLastName = searchLastName;
			let updatedEmail = searchEmail;
			let updatedInstitution = searchInstitution;
			let updatedLicenseName = searchLicenseName;
			let updatedTier = searchTier;
			let updatedDuration = searchDuration;
			let updatedID = searchID;
			let updatedExpiryDate = searchExpiryDate;
			let updatedComment = searchComment;

			if (searchString !== '') {
				updatedCreatedAt = searchString;
				updatedFirstName = searchString;
				updatedLastName = searchString;
				updatedEmail = searchString;
				updatedInstitution = searchString;
				updatedLicenseName = searchString;
				updatedTier = searchString;
				updatedDuration = searchString;
				updatedID = searchString;
				updatedExpiryDate = searchString;
				updatedComment = searchString;
			}

			let licenses;
			if (
				searchString == '' ||
				searchString === undefined ||
				searchString === null
			) {
				const filterOptions: any = [];

				// Only free licenses should be returned, these are licenses without a payment_intent value
				// So we filter out any entries where the payment intent is null
				filterOptions.push({
					payment_intent: { $null: true },
				});

				if (searchCreatedAt != '') {
					filterOptions.push({
						start_date: { $contains: searchCreatedAt },
					});
				}

				if (searchLicenseName != '') {
					filterOptions.push({
						account_license: { account: { $contains: searchLicenseName } },
					});
				}

				if (searchInstitution != '') {
					filterOptions.push({
						school_name: { $contains: searchInstitution },
					});
				}
				if (searchExpiryDate != '') {
					filterOptions.push({
						expiry_date: { $contains: searchExpiryDate },
					});
				}

				if (searchID != '') {
					filterOptions.push({
						license_number: { $contains: searchID },
					});
				}

				if (searchTier != '') {
					filterOptions.push({
						account_license: { license: { $contains: searchTier } },
					});
				}

				if (searchDuration != '') {
					filterOptions.push({
						account_license: { period: { $contains: searchDuration } },
					});
				}

				if (searchLastName != '') {
					filterOptions.push({
						member: { lastName: { $contains: searchLastName } },
					});
				}

				if (searchFirstName != '') {
					filterOptions.push({
						member: { firstName: { $contains: searchFirstName } },
					});
				}

				if (searchEmail != '') {
					filterOptions.push({
						admin: { email: { $contains: searchEmail } },
					});
				}

				if (searchComment != '') {
					filterOptions.push({
						comment: { $contains: searchComment },
					});
				}

				licenses = await strapi.entityService.findMany(
					'api::user-license.user-license',
					{
						populate: {
							admin: true,
							account_license: true,
							member: true,
						},
						filters: {
							$and: filterOptions,
						},
						sort: [
							// First level boolean decides which field priority sort
							// Second level decides asc/desc option
							sortByExpiryDate != null
								? { expiry_date: sortByExpiryDate ? 'asc' : 'desc' }
								: {},
							{
								member:
									sortByFirstName != null
										? {
												firstName: sortByFirstName ? 'asc' : 'desc',
										  }
										: sortByLastName != null
										? { lastName: sortByLastName ? 'asc' : 'desc' }
										: {},
							},
							sortByEmail != null
								? { admin: { email: sortByEmail ? 'asc' : 'desc' } }
								: {},
							sortByTier != null
								? { account_license: { license: sortByTier ? 'asc' : 'desc' } }
								: sortByDuration != null
								? {
										account_license: {
											period: sortByDuration ? 'asc' : 'desc',
										},
								  }
								: {},
							sortByID != null ? { id: sortByID ? 'asc' : 'desc' } : {},
							sortByCreatedAt != null
								? { createdAt: sortByCreatedAt ? 'asc' : 'desc' }
								: {},
							sortByLicenseName != null
								? {
										account_license: {
											account: sortByLicenseName ? 'asc' : 'desc',
										},
								  }
								: {},
							sortByInstitution != null
								? { school_name: sortByInstitution ? 'asc' : 'desc' }
								: {},
							sortByComment != null
								? { comment: sortByComment ? 'asc' : 'desc' }
								: {},
						],
					}
				);
			} else {
				licenses = await strapi.entityService.findMany(
					'api::user-license.user-license',
					{
						populate: {
							admin: true,
							account_license: true,
							member: true,
						},
						filters: {
							$or: [
								{ id: { $contains: updatedID } },
								{ start_date: { $contains: updatedCreatedAt } },
								{ school_name: { $contains: updatedInstitution } },
								{ expiry_date: { $contains: updatedExpiryDate } },
								{
									member: {
										firstName: { $contains: updatedFirstName },
									},
								},
								{
									member: {
										lastName: { $contains: updatedLastName },
									},
								},
								{
									admin: {
										email: { $contains: updatedEmail },
									},
								},
								{
									account_license: {
										period: { $contains: updatedDuration },
									},
								},
								{
									account_license: {
										account: { $contains: updatedLicenseName },
									},
								},
								{
									account_license: {
										license: { $contains: updatedTier },
									},
								},
								{ license_number: { $contains: updatedID } },
								{ comment: { $contains: updatedComment } },
							],
						},
						sort: [
							// First level boolean decides which field priority sort
							// Second level decides asc/desc option
							sortByExpiryDate != null
								? { expiry_date: sortByExpiryDate ? 'asc' : 'desc' }
								: {},
							{
								member:
									sortByFirstName != null
										? {
												firstName: sortByFirstName ? 'asc' : 'desc',
										  }
										: sortByLastName != null
										? { lastName: sortByLastName ? 'asc' : 'desc' }
										: {},
							},
							sortByEmail != null
								? { admin: { email: sortByEmail ? 'asc' : 'desc' } }
								: {},
							sortByTier != null
								? { account_license: { license: sortByTier ? 'asc' : 'desc' } }
								: sortByDuration != null
								? {
										account_license: {
											period: sortByDuration ? 'asc' : 'desc',
										},
								  }
								: {},
							sortByID != null ? { id: sortByID ? 'asc' : 'desc' } : {},
							sortByCreatedAt != null
								? { createdAt: false ? 'asc' : 'desc' }
								: {},
							sortByLicenseName != null
								? {
										account_license: {
											account: sortByLicenseName ? 'asc' : 'desc',
										},
								  }
								: {},
							sortByInstitution != null
								? { school_name: sortByInstitution ? 'asc' : 'desc' }
								: {},
							sortByComment != null
								? { comment: sortByComment ? 'asc' : 'desc' }
								: {},
						],
					}
				);
			}

			await Promise.all(licenses);
			const invoices = [];
			const promises = [];
			const firstPromises = [];

			const customers = [];

			await Promise.all(promises);

			// Combine the licenses and invoices into a single response
			const combinedResult = licenses.map((license, index) => {
				return {
					license: license,
					invoice: invoices[index],
				};
			});

			return ctx.send(combinedResult);
		} catch (e) {
			strapi.log.debug(e);
		}
	},

	// When called this calculates all the cpu usage for the year
	// per user
	calculateCpuUsage: async (ctx) => {
		await updateCpuHours();

		return ctx.send({ message: 'Calculate CPU Usage triggered' }, 200);
	},
};
