export default {
	async afterUpdate(event) {
		const { result, params } = event;
		strapi.log.debug('Stripe invoice updated');
		strapi.log.debug(JSON.stringify(result));
		strapi.log.debug(JSON.stringify(params));

		// Update status for each user license
		if (result.user_licenses && Array.isArray(result.user_licenses)) {
			for (const license of result.user_licenses) {
				strapi.log.debug(`Updating status for license ${license.id}`);
				await strapi.service('api::user-license.user-license').updateLicenseStatus(license.id);
			}
		}
	}
}