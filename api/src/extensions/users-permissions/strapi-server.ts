import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import Stripe from 'stripe';

import user from './content-types/user';

export default (plugin) => {
	plugin.routes['content-api'].routes.push(
		{
			method: 'PUT',
			path: '/users/me',
			handler: 'user.updateMe',
		},
		{
			method: 'PUT',
			path: '/users/updateUnregisteredUser',
			handler: 'user.updateUnregisteredUser',
		},
		{
			method: 'POST',
			path: '/auth/login',
			handler: 'auth.login',
		},
		{
			method: 'POST',
			path: '/users/confirm-user',
			handler: 'user.confirmUserAndLogin',
		},
		{
			method: 'POST',
			path: '/users/confirm-licence',
			handler: 'user.confirmUserLicenceSelection',
		},
		{
			method: 'POST',
			path: '/users/request-email-update',
			handler: 'user.requestEmailUpdate',
		},
		{
			method: 'POST',
			path: '/users/confirm-email-update',
			handler: 'user.confirmEmailUpdate',
		}
	);
	plugin.contentTypes.user = user;

	plugin.controllers.user.me = async (ctx) => {
		const { id } = ctx.state.user;

		if (!id) {
			return ctx.send({ message: 'User not found' }, 400);
		}

		try {
			const findUser = await strapi.db
				.query('plugin::users-permissions.user')
				.findOne({
					select: [
						'id',
						'email',
						'username',
						'firstName',
						'lastName',
						'country',
						'contactNumber',
						'createdAt',
						'dateOfLastPasswordUpdate',
					],
					where: { id },
					populate: {
						//@ts-ignore
						user_licenses_member: {
							select: ['id', 'expiry_date', 'school_name', 'license_name'],
						},
						user_licenses_admin: {
							select: ['id', 'expiry_date', 'school_name', 'license_name'],
						},
						role: {
							select: ['name'],
						},
					},
				});

			return ctx.send(findUser, 200);
		} catch (error) {
			strapi.log.error(error);
			return ctx.send(
				{
					error: {
						...error,
						message: 'There has been an error trying to find user',
					},
				},
				500
			);
		}
	};

	plugin.controllers.user.updateMe = async (ctx) => {
		const { id } = ctx.state.user;

		if (!id) {
			return ctx.send({ message: 'User not found' }, 400);
		}

		try {
			await strapi.db.query('plugin::users-permissions.user').update({
				where: { id },
				data: ctx.request.body,
			});

			return ctx.send(
				{
					message: 'User successfully updated',
				},
				200
			);
		} catch (error) {
			strapi.log.error(error);
			return ctx.send(
				{
					error: {
						...error,
						message: 'There has been an error trying to update user',
					},
				},
				500
			);
		}
	};

	plugin.controllers.user.updateUnregisteredUser = async (ctx) => {
		const { id, resetPasswordToken, firstName, lastName, password } =
			ctx.request.body;
		if (!id || !resetPasswordToken) {
			return ctx.send({ message: 'User not found' }, 400);
		}

		try {
			const hashedPassword = await bcrypt.hash(password, 10);
			const dateOfLastPasswordUpdate = new Date();

			await strapi.db.query('plugin::users-permissions.user').update({
				where: { id, resetPasswordToken },
				data: {
					resetPasswordToken: null,
					firstName,
					lastName,
					provider: 'local',
					password: hashedPassword,
					dateOfLastPasswordUpdate,
					role: 1, //local value is 7, for testing purposes
					active: true,
					confirmed: true,
				},
			});

			return ctx.send(
				{
					message: 'User successfully updated',
				},
				200
			);
		} catch (error) {
			strapi.log.error(error);
			return ctx.send(
				{
					error: {
						...error,
						message: 'There has been an error trying to update user',
					},
				},
				500
			);
		}
	};

	plugin.controllers.user.requestEmailUpdate = async (ctx) => {
		const { id } = ctx.state.user;
		const { newEmail } = ctx.request.body;

		if (!id) {
			return ctx.send({ message: 'User not found' }, 400);
		}

		if (!newEmail) {
			return ctx.send({ message: 'New email is required' }, 400);
		}

		// Check if email is already in use
		const existingUser = await strapi.db
			.query('plugin::users-permissions.user')
			.findOne({
				where: { email: newEmail },
			});

		if (existingUser) {
			return ctx.send({ message: 'Email already in use' }, 400);
		}

		try {
			// Get current user
			const user = await strapi.db
				.query('plugin::users-permissions.user')
				.findOne({
					where: { id },
				});

			// Generate confirmation token
			const confirmationToken = crypto.randomBytes(20).toString('hex');
			const tokenExpiration = new Date();
			tokenExpiration.setHours(tokenExpiration.getHours() + 24); // Token valid for 24 hours

			// Store token in database
			await strapi.db.query('plugin::users-permissions.user').update({
				where: { id },
				data: {
					confirmationToken: confirmationToken, // Use confirmationToken instead of resetPasswordToken
					previousEmail: user.email, // Store current email to use during confirmation
				},
			});

			// Get frontend URL from configuration or environment
			const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
			
			// Generate confirmation URL
			const confirmationUrl = `${frontendUrl}/email-confirmation?token=${confirmationToken}&email=${encodeURIComponent(newEmail)}`;
			
			// Check if we're in development mode to bypass email sending
			const isDev = process.env.NODE_ENV === 'development';
			
			if (isDev) {
				// Log the confirmation URL for development purposes
				strapi.log.info('Email confirmation URL (DEV MODE):', confirmationUrl);
				strapi.log.info('Email would have been sent to:', newEmail);
				
				// In development, we'll still return success to allow testing the flow
				return ctx.send(
					{
						message: 'DEV MODE: Email update requested. Check server logs for confirmation URL.',
						confirmationUrl: confirmationUrl, // Only include this in dev mode
					},
					200
				);
			} else {
				// In production/UAT, actually send the email
				try {
					// Read the template file
					const fs = require('fs');
					const path = require('path');
					const handlebars = require('handlebars');
					const juice = require('juice');
					
					// Get template file paths
					const rootDir = path.resolve(__dirname, '../../../..');
					const templateFile = fs.readFileSync(
						path.join(rootDir, 'templates/updateEmail.hbs'),
						'utf-8'
					);
					const css = fs.readFileSync(
						path.join(rootDir, 'public/styles/styles.css'),
						'utf-8'
					);
					
					// Compile the template
					const template = handlebars.compile(templateFile);
					const html = template({
						name: `${user.firstName} ${user.lastName}`,
						confirmationUrl,
						currentEmail: user.email,
						newEmail: newEmail
					});
					
					// Create email template object
					const emailTemplate = {
						subject: 'Confirm your new email address',
						text: `Please confirm your new email address by visiting: ${confirmationUrl}`,
						from: 'contact@choice-metrics.com',
						replyTo: 'contact@choice-metrics.com',
						html: juice(html, {
							removeStyleTags: true,
							preserveMediaQueries: true,
							extraCss: css,
						}),
					};
					
					// Send the email
					await strapi.plugins['email'].services.email.sendTemplatedEmail(
						{
							to: newEmail,
						},
						emailTemplate
					);
				} catch (emailError) {
					strapi.log.error('Email sending error:', emailError);
					return ctx.send(
						{
							error: {
								message: 'Failed to send confirmation email. Please try again later.',
							},
						},
						500
					);
				}
				
				return ctx.send(
					{
						message: 'Email update requested. Please check your new email for confirmation.',
					},
					200
				);
			}
		} catch (error) {
			strapi.log.error(error);
			return ctx.send(
				{
					error: {
						...error,
						message: 'There has been an error trying to update email',
					},
				},
				500
			);
		}
	};

	plugin.controllers.user.confirmEmailUpdate = async (ctx) => {
		const { token, email } = ctx.request.body;

		if (!token || !email) {
			return ctx.send({ message: 'Token and email are required' }, 400);
		}

		try {
			console.log(`[STRIPE_DEBUG] Confirming email update from ${token} to ${email}`);
			
			// Find user by token
			const user = await strapi.db
				.query('plugin::users-permissions.user')
				.findOne({
					where: { confirmationToken: token },
				});

			if (!user) {
				console.log(`[STRIPE_DEBUG] No user found with token ${token}`);
				return ctx.send({ message: 'Invalid or expired token' }, 400);
			}

			// Save old email for later use with Stripe
			const oldEmail = user.previousEmail || user.email;
			console.log(`[STRIPE_DEBUG] User found: ${user.id}, updating email from ${oldEmail} to ${email}`);
			console.log(`[STRIPE_DEBUG] User has stripeCustomerId: ${user.stripeCustomerId ? 'YES' : 'NO'}`);

			// Update user email
			await strapi.db.query('plugin::users-permissions.user').update({
				where: { id: user.id },
				data: {
					email: email,
					username: email,
					confirmationToken: null,
				},
			});
			
			console.log(`[STRIPE_DEBUG] Updated user email in database`);

			// Check if we're in development mode to bypass Stripe operations
			const isDev = process.env.NODE_ENV === 'development';
			console.log(`[STRIPE_DEBUG] Environment: ${isDev ? 'DEVELOPMENT' : 'PRODUCTION'}`);
			
			if (isDev) {
				// In development, log what would have happened but skip Stripe operations
				console.log(`[STRIPE_DEBUG] Skipping Stripe operations in development mode`);
				strapi.log.info('DEV MODE: Email update confirmed for user:', user.id);
				strapi.log.info('DEV MODE: Old email:', oldEmail);
				strapi.log.info('DEV MODE: New email:', email);
				
				if (user.stripeCustomerId) {
					strapi.log.info('DEV MODE: Would have updated Stripe customer:', user.stripeCustomerId);
				} else {
					strapi.log.info('DEV MODE: Would have searched for Stripe customer with email:', oldEmail);
				}
				
				// Clear previous email in development mode
				await strapi.db.query('plugin::users-permissions.user').update({
					where: { id: user.id },
					data: {
						previousEmail: null,
					},
				});
				
				return ctx.send(
					{
						message: 'Email successfully updated (DEV MODE - Stripe operations skipped)',
					},
					200
				);
			}
			
			// In production/UAT, proceed with Stripe operations
			console.log(`[STRIPE_DEBUG] Starting Stripe operations`);
			
			// Check if user has a Stripe customer ID
			if (user.stripeCustomerId) {
				try {
					console.log(`[STRIPE_DEBUG] User has Stripe customer ID: ${user.stripeCustomerId}`);
					
					// Initialize Stripe with your secret key
					const stripe = new Stripe(process.env.STRIPE_KEY, {
						apiVersion: '2025-02-24.acacia', // Updated API version
					});
					
					console.log(`[STRIPE_DEBUG] Stripe initialized with API version: 2025-02-24.acacia`);
					strapi.log.info('Attempting to update Stripe customer', user.stripeCustomerId, 'with new email', email);
					console.log(`[STRIPE_DEBUG] Attempting to update Stripe customer ${user.stripeCustomerId} with new email ${email}`);

					// Update email in Stripe
					try {
						const updatedCustomer = await stripe.customers.update(user.stripeCustomerId, {
							email: email,
						});
						
						console.log(`[STRIPE_DEBUG] Successfully updated Stripe customer email`);
						strapi.log.info('Successfully updated email in Stripe for customer', user.stripeCustomerId, 'from', oldEmail, 'to', email);
						strapi.log.debug('Stripe customer details:', JSON.stringify(updatedCustomer));
					} catch (updateError) {
						console.log(`[STRIPE_DEBUG] Error updating Stripe customer: ${updateError.message}`);
						strapi.log.error('Error updating Stripe customer:', updateError);
					}

					// Clear previous email now that Stripe is updated
					await strapi.db.query('plugin::users-permissions.user').update({
						where: { id: user.id },
						data: {
							previousEmail: null,
						},
					});
					
					console.log(`[STRIPE_DEBUG] Cleared previousEmail field for user ${user.id}`);
					strapi.log.info('Cleared previousEmail field for user', user.id);
				} catch (stripeError) {
					console.log(`[STRIPE_DEBUG] Stripe error when updating customer: ${stripeError.message}`);
					strapi.log.error('Stripe error when updating customer', user.stripeCustomerId, ':', stripeError);
					// Don't fail the whole operation if Stripe update fails
				}
			} else {
				// Try to find customer by email
				console.log(`[STRIPE_DEBUG] User has no Stripe customer ID, will search by email: ${oldEmail}`);
				try {
					const stripe = new Stripe(process.env.STRIPE_KEY, {
						apiVersion: '2025-02-24.acacia', // Updated API version
					});
					
					console.log(`[STRIPE_DEBUG] Stripe initialized for email search`);
					strapi.log.info('User has no stripeCustomerId, searching for Stripe customer with email:', oldEmail);

					// Search for customers with the old email
					try {
						console.log(`[STRIPE_DEBUG] Searching for Stripe customers with email: ${oldEmail}`);
						const customers = await stripe.customers.list({
							email: oldEmail,
							limit: 1,
						});
						
						console.log(`[STRIPE_DEBUG] Search complete, found ${customers.data.length} customers`);

						if (customers.data.length > 0) {
							const customerId = customers.data[0].id;
							
							console.log(`[STRIPE_DEBUG] Found Stripe customer: ${customerId}`);
							strapi.log.info('Found Stripe customer', customerId, 'with email', oldEmail);
							
							// Update the customer's email in Stripe
							try {
								console.log(`[STRIPE_DEBUG] Updating customer ${customerId} email to ${email}`);
								const updatedCustomer = await stripe.customers.update(customerId, {
									email: email,
								});
								
								console.log(`[STRIPE_DEBUG] Successfully updated customer email`);
								strapi.log.info('Successfully updated email in Stripe for customer', customerId, 'from', oldEmail, 'to', email);
								strapi.log.debug('Stripe customer details:', JSON.stringify(updatedCustomer));
							} catch (updateError) {
								console.log(`[STRIPE_DEBUG] Error updating customer email: ${updateError.message}`);
								strapi.log.error('Error updating customer email:', updateError);
							}

							// Save the stripe customer ID
							await strapi.db.query('plugin::users-permissions.user').update({
								where: { id: user.id },
								data: {
									stripeCustomerId: customerId,
									previousEmail: null,
								},
							});
							
							console.log(`[STRIPE_DEBUG] Updated user record with Stripe customer ID`);
							strapi.log.info('Updated user', user.id, 'with Stripe customer ID', customerId, 'and cleared previousEmail');
						} else {
							// No customer found, just clear the previous email
							console.log(`[STRIPE_DEBUG] No Stripe customer found with email ${oldEmail}`);
							strapi.log.info('No Stripe customer found with email', oldEmail);
							await strapi.db.query('plugin::users-permissions.user').update({
								where: { id: user.id },
								data: {
									previousEmail: null,
								},
							});
							
							console.log(`[STRIPE_DEBUG] Cleared previousEmail field without Stripe update`);
							strapi.log.info('Cleared previousEmail field for user', user.id, 'without Stripe update');
						}
					} catch (listError) {
						console.log(`[STRIPE_DEBUG] Error listing customers: ${listError.message}`);
						strapi.log.error('Error listing Stripe customers:', listError);
					}
				} catch (stripeError) {
					console.log(`[STRIPE_DEBUG] Stripe initialization error: ${stripeError.message}`);
					strapi.log.error('Stripe error:', stripeError);
					// Don't fail the whole operation if Stripe search/update fails
					
					// Clear previous email anyway
					await strapi.db.query('plugin::users-permissions.user').update({
						where: { id: user.id },
						data: {
							previousEmail: null,
						},
					});
				}
			}

			return ctx.send(
				{
					message: 'Email successfully updated',
				},
				200
			);
		} catch (error) {
			strapi.log.error(error);
			return ctx.send(
				{
					error: {
						...error,
						message: 'There has been an error confirming email update',
					},
				},
				500
			);
		}
	};

	plugin.controllers.auth.changePassword = async (ctx) => {
		const { id } = ctx.state.user;
		const { currentPassword, password } = ctx.request.body;
		try {
			const user = await strapi.plugins[
				'users-permissions'
			].services.user.fetch(id);

			const isValidPassword = await bcrypt.compare(
				currentPassword,
				user.password
			);

			if (!isValidPassword) {
				return ctx.send(
					{
						error: {
							message: 'Current password is incorrect',
						},
					},
					500
				);
			}

			const hashedPassword = await bcrypt.hash(password, 10);
			const dateOfLastPasswordUpdate = new Date();
			const updatedUser = await strapi.db
				.query('plugin::users-permissions.user')
				.update({
					where: { id },
					data: { password: hashedPassword, dateOfLastPasswordUpdate },
				});
			return ctx.send(
				{
					dateOfLastPasswordUpdate: updatedUser.dateOfLastPasswordUpdate,
				},
				200
			);
		} catch (error) {
			strapi.log.error(error);
			return ctx.send(
				{
					error: {
						...error,
						message: 'There has been an error trying to update user',
					},
				},
				500
			);
		}
	};

	// POST /api/users-permissions/auth/login
	plugin.controllers.auth.login = async (ctx, next) => {
		const email = ctx.request.body.identifier;

		if (!email) {
			return ctx.send(
				{ error: { message: 'Invalid identifier or password' } },
				400
			);
		}

		const user = await strapi.db
			.query('plugin::users-permissions.user')
			.findOne({
				select: ['id', 'email', 'confirmed'],
				where: {
					email,
				},
				populate:{user_licenses_member:true, role:true}
			});

		if (!user) {
			return ctx.send(
				{ error: { message: 'Invalid identifier or password' } },
				400
			);
		}
		if (!user.confirmed) {
			return ctx.send(
				{
					error: { message: 'Please confirm your account before signing in' },
				},
				400
			);
		}
		try {
				await strapi
				.plugin('users-permissions')
				.controller('auth')
				.callback(ctx, next);

				if (ctx.response.body) {
          // Add additional key-value pairs to the response body
          ctx.response.body.user.user_licenses_member = user.user_licenses_member;
					ctx.response.body.user.role = user.role;
        }
		} catch (error) {
			return ctx.send({ error: { ...error } }, 400);
		}
	};

	plugin.controllers.user.confirmUserAndLogin = async (ctx) => {
		const { email, token } = ctx.request.body;
		try {
			const user = await strapi.db
				.query('plugin::users-permissions.user')
				.update({
					select: ['id', 'email', 'confirmed'],
					data: {
						confirmationToken: '',
						confirmed: true,
					},
					where: {
						$and: [
							{
								email,
							},
							{
								confirmationToken: token,
							},
						],
					},
				});

			if (user) {
				const authToken = strapi.plugins[
					'users-permissions'
				].services.jwt.issue({ id: user.id });

				return ctx.send(
					{
						jwt: authToken,
						user: {
							id: user.id,
							username: user.username,
							email: user.email,
						},
					},
					200
				);
			}
		} catch (error) {
			strapi.log.error(error);
			return ctx.send(
				{
					error: {
						...error,
						message: 'There has been an error trying to confirm the account',
					},
				},
				500
			);
		}
	};

	plugin.controllers.user.confirmUserLicenceSelection = async (ctx) => {
		const { email, token, userAcceptedInvitation } = ctx.request.body;
		try {
			const user = await strapi.db
				.query('plugin::users-permissions.user')
				.findOne({
					select: ['id'],
					populate: {
						//@ts-ignore
						pending_confirmation_license: {
							select: ['id'],
						},
					},
					where: {
						$and: [
							{
								email,
							},
							{
								confirmationToken: token,
							},
						],
					},
				});
			if (!user) {
				return ctx.send({ message: 'User not found' }, 404);
			}
			if (userAcceptedInvitation) {
				await strapi.db.query('plugin::users-permissions.user').update({
					select: ['id', 'email', 'confirmed'],
					data: {
						confirmationToken: '',
						user_licenses_member: user.pending_confirmation_license.id,
						pending_confirmation_license: null,
					},
					where: {
						id: user.id,
					},
				});
			} else {
				await strapi.db.query('plugin::users-permissions.user').update({
					select: ['id', 'email', 'confirmed'],
					data: {
						confirmationToken: '',
						pending_confirmation_license: null,
					},
					where: {
						id: user.id,
					},
				});
			}

			return ctx.send(
				{
					success: true,
				},
				200
			);
		} catch (error) {
			strapi.log.error(error);
			return ctx.send(
				{
					error: {
						...error,
						message: 'There has been an error trying to confirm the account',
					},
				},
				500
			);
		}
	};
	return plugin;
};
