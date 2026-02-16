/**
 * project service
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreService('api::project.project', () => ({
	async getHighestAccountLicenseFromProject(projectId) {
		const project = await strapi.db.query('api::project.project').findOne({
			select: ['id'],
			populate: {
				// @ts-ignore
				users: {
					select: ['id'],
					populate: {
						user_licenses_member: {
							select: ['id'],
							populate: {
								account_license: {
									select: ['id', 'license'],
								},
							},
						},
					},
				},
			},
			where: {
				id: projectId,
			},
		});
		const users = project.users;

		const licenses = ['Basic', 'Classroom', 'Standard', 'Advanced',];
		let highestIndex = 0;

		for (const user of users) {
			if (user.user_licenses_member) {
				const licenseName = user.user_licenses_member.account_license.license;
				if (licenses.indexOf(licenseName) > highestIndex) {
					highestIndex = licenses.indexOf(licenseName);
				}
			}
		}

		return {
			users: project.users.map((user) => user.id),
			license: licenses[highestIndex],
		};
	},
}));
