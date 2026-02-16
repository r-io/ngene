import { updateCpuHours } from '../config/functions/cpu-hours-helper';

const checkForExpiringBasicLicenses = async () => {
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
				await strapi
					?.service('api::notification.notification') // @ts-ignore
					?.sendLicenseAboutToExpireEmail({
						firstName,
						lastName,
						email,
					});
			}
		});
	} catch (error) {
		strapi.log.error(error);
	}
};

const checkForQueuedPreparingExperiment = async () => {
	// Stop script that has been running for too long
	await strapi.service('api::experiment.experiment').stopScriptRunningTooLong();

	const queued = await strapi.db.query('api::experiment.experiment').findMany({
		where: {
			status: {
				$in: ['queued', 'preparing'],
			},
		},
	});

	for (const queuedExperiment of queued) {
		await strapi.entityService.update(
			'api::experiment.experiment',
			queuedExperiment.id,
			{
				data: {
					status: 'pending',
				},
			}
		);
	}

	await strapi.service('api::aws-manager.aws-manager').updateServiceCount();
};

const runAsScheduler = process.env.IS_SCHEDULER === 'true';

const syncStripeInvoices = async () => {
	const syncSettings = await strapi.entityService.findMany(
		'api::sync-controller.sync-controller',
		{
			filters: {
				sync_target: 'stripe',
			},
		}
	);
	if (syncSettings[0].is_enabled == true) {
		strapi.log.debug('Triggered stripe invoice sync');
		await strapi
			.service('api::stripe-invoice.stripe-invoice')
			.syncAllStripeInvoices();
	}
};

const updateStripeInvoices = async () => {
	const syncSettings = await strapi.entityService.findMany(
		'api::sync-controller.sync-controller',
		{
			filters: {
				sync_target: 'update-stripe-invoices',
			},
		}
	);
	if (syncSettings[0].is_enabled == true) {
		strapi.log.debug('Triggered stripe invoice update');
		await strapi
			.service('api::stripe-invoice.stripe-invoice')
			.updateStripeInvoices();
	}
};

const updateCpuAnalytics = async () => {
	await strapi.service('api::cpu-analytic.cpu-analytic').updateCpuAnalytics();
};

const updateUserAnalytics = async () => {
	await updateCpuHours();
};

const cronTasks = runAsScheduler
	? {
			'0 * * * *': async () => {
				await strapi
					.service('api::heartbeat.heartbeat')
					.removeExpiredHeartbeats();
				// Update to the latest status of the invoice is set to happen
				// once an hour
				await updateStripeInvoices();
			},
			'30 14 * * *': async () => {
				await checkForExpiringBasicLicenses();
			},
			'10 * * * * *': async () => {
				await checkForQueuedPreparingExperiment();
			},
			'0 0 * * * *': async () => {
				await strapi
					.service('api::heartbeat.heartbeat')
					.removeExpiredHeartbeats();
			},
			// Once a day check if invoices are up to date with stripe
			// if not update them
			'* * 23 * * *': async () => {
				await syncStripeInvoices();
			},
			// Once a day add the newly run experiments to analytics
			// '* * 23 * * *': async () => {
			// 	await updateCpuAnalytics();
			// },
			// Once a day update the user analytics
			'0 0 23 * * *': async () => {
				await updateUserAnalytics();
			},
	  }
	: {};

export default cronTasks;
