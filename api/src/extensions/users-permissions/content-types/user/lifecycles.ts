import crypto from 'crypto';

export default {
	async afterUpdate(event) {
		try{
		const { result, params } = event;

		// Update status for each user license
		if (result.user_licenses_member ) {
				const license= result.user_licenses_member;
				strapi.log.debug(`Updating status for license ${license.id}`);
				await strapi.service('api::user-license.user-license').updateLicenseStatus(license.id);
		}
		} catch (error) {
			//@ts-ignore
			strapi.log.debug('Error updating user licenses from user update lifecycle');
			strapi.log.error(error);
		}
	},

	// This is to update the status of the user license before the user is updated
	// as the user license may be different before and after the user is updated
	// so we account for both.
	async beforeUpdate(event) {
		try{
		const { result, params } = event;

		const existingEntries = await strapi.db.query('plugin::users-permissions.user').findOne(
			{
				where: params.where,
				populate: {
					user_licenses_member: true
				}
			}
		);

		const entry = existingEntries; // Get the first matching entry
		const entryId = entry?.id;

		if (!entryId) {
			throw new Error('Entry not found during beforeUpdate lifecycle.');
		}

		// set the old license to unassigned
		if(params.data.user_licenses_member !== entry.user_licenses_member.id){
		const upRes =	await strapi.db.query('api::user-license.user-license').update({
				where: {
					id: entry.user_licenses_member.id
				},
				data: {
					status: 'unassigned'
				}
			});
			strapi.log.error(JSON.stringify(upRes));
		}
		} catch (error) {
			//@ts-ignore
			strapi.log.debug('Error updating user licenses from user before update lifecycle');
			strapi.log.error(error);
		}
	},

	beforeCreate(event) {
		try {
			const uuid = crypto.randomUUID();
			const uuidConfirmation = crypto.randomUUID();
			event.params.data.confirmed = false;
			event.params.data.active = false;
			event.params.data.resetPasswordToken = uuid;
			event.params.data.confirmationToken = uuidConfirmation;
		} catch (error) {
			//@ts-ignore
			strapi.log.error(error);
		}
	},
	async afterCreate(event) {
		try {
			const { email, firstName, resetPasswordToken, isCreatedByAdmin } =
				event.params.data;
			if (isCreatedByAdmin) {
				//@ts-ignore
				const findUserId = await strapi.db
					.query('plugin::users-permissions.user')
					.findOne({
						select: ['id'],
						where: { email },
					});
				const encodedEmail = encodeURIComponent(email);

				const url = `${process.env.FRONTEND_URL}/account-confirmation?email=${encodedEmail}&id=${findUserId.id}&code=${resetPasswordToken}`;

				await strapi
					?.service('api::notification.notification') // @ts-ignore
					?.sendNewLicenseInviteEmail({
						firstName,
						email,
						confirmationURL: url,
					});

				// If the user was created by an admin we can stop after sending the 'newLicenseInviteEmail'
				return;
			}

			// IF a new user registers on their own to Ngene, check if they have received the invite email
			// if not email it to them.

			// Send welcome email with new license details if new license have been
			// Created and the user never received their confirmation email.
			const user = await strapi.db
			.query('plugin::users-permissions.user')
			.findOne({
				populate:{
					user_license_admin:true,
				},
				where: { email },
			});

			if (user && !user.confirmed) {
				const encodedEmail = encodeURIComponent(user.email);
				const url = `${process.env.FRONTEND_URL}/confirm-account?email=${encodedEmail}&token=${user.confirmationToken}`;
				let licensesNumberStrings = '';

				if(user.user_license_admin){
					// If the user has licenses.
					await user.user_licenses_admin.forEach((license, index) => {
						if (index === user.user_licenses_admin.length - 1) {
							licensesNumberStrings += `and ${license.license_number}`;
						} else if (index === user.user_licenses_admin.length - 2) {
							licensesNumberStrings += `${license.license_number} `;
						} else {
							licensesNumberStrings += `${license.license_number}, `;
						}
					});
				

					if (user.user_licenses_admin.length > 1) {
						await strapi
							?.service('api::notification.notification') // @ts-ignore
							?.sendNewMultipleLicenseEmail({
								firstName: user.firstName,
								email: user.email,
								licenseString: licensesNumberStrings,
								confirmationURL: url,
							});
					} 
				} else {
					// If the user does not have licenses but has triggered an 
					// account to be created
					await strapi
						?.service('api::notification.notification') // @ts-ignore
						?.sendNewSingleAccountNoLicenseEmail({
							firstName: user.firstName,
							email: user.email,
							confirmationURL: url,
						});
				}
			}

		} catch (error) {
			//@ts-ignore
			strapi.log.error(error);
		}
	},
};
