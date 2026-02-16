/**
 * heartbeat service
 */

import { Entity, factories } from '@strapi/strapi';
import { errors } from '@strapi/utils';

const { ApplicationError } = errors;

export default factories.createCoreService(
	'api::heartbeat.heartbeat',
	({ strapi }) => ({
		async getTotalActiveUsers(): Promise<number> {
			const entityService = strapi.entityService;

			if (!entityService) {
				throw new ApplicationError('Error retrieving EntityService');
			}

			const clusterSettings = await entityService.findMany(
				'api::cluster-setting.cluster-setting',
				{
					fields: ['user_count_timeout'],
				}
			);

			const minutes = clusterSettings ? clusterSettings.user_count_timeout : 1;
			const window = minutes * 60 * 1000;
			const entries = await entityService.findMany('api::heartbeat.heartbeat', {
				filters: {
					last_heartbeat: { $gt: new Date(new Date().getTime() - window) },
				},
			});

			return entries.length;
		},
		async updateHeartbeat(userId: Entity.ID) {
			const entityService = strapi.entityService;

			if (!entityService) {
				throw new ApplicationError('Error retrieving EntityService');
			}

			const existingUser = await entityService.findOne(
				'plugin::users-permissions.user',
				userId,
				{
					populate: {
						heartbeat: true,
					},
				}
			);

			if (existingUser.heartbeat) {
				return await entityService.update(
					'api::heartbeat.heartbeat',
					existingUser.heartbeat.id,
					{
						data: { last_heartbeat: new Date() },
					}
				);
			} else {
				return await entityService.create('api::heartbeat.heartbeat', {
					data: { last_heartbeat: new Date(), users_permissions_user: userId },
				});
			}
		},
		async removeExpiredHeartbeats(): Promise<void> {
			const entityService = strapi.entityService;

			if (!entityService) {
				throw new ApplicationError('Error retrieving EntityService');
			}

			const clusterSettings = await entityService.findMany(
				'api::cluster-setting.cluster-setting',
				{
					fields: ['user_cleanup_window'],
				}
			);

			const minutes = clusterSettings ? clusterSettings.user_cleanup_window : 2;
			const window = minutes * 60 * 1000;

			const db = strapi.db;

			if (!db) {
				throw new ApplicationError('Error retrieving Query Service');
			}

			const result = await db.query('api::heartbeat.heartbeat').deleteMany({
				where: {
					last_heartbeat: { $lt: new Date(new Date().getTime() - window) },
				},
			});

			strapi.log.debug(`Cleared ${result.count} heartbeat records`);
		},
	})
);
