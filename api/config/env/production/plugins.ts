import { Strapi } from '@strapi/strapi';
import { Socket } from 'socket.io';
import { fromContainerMetadata } from '@aws-sdk/credential-providers';

const runAsScheduler = process.env.IS_SCHEDULER === 'true';

export default {
	upload: {
		config: {
			provider: 'aws-s3',
			providerOptions: {
				region: process.env.AWS_REGION,
				params: {
					Bucket: process.env.AWS_BUCKET,
				},
			},
		},
	},
	io: {
		enabled: !runAsScheduler,
		config: {
			IOServerOptions: {
				cors: { origin: process.env.CORS_URL, methods: ['GET'] },
			},
			events: [
				{
					name: 'connection',
					handler: ({ strapi }: { strapi: Strapi }, socket: Socket) => {
						socket.conn.on('packet', async ({ type }: { type: string }) => {
							// called for each packet received
							if (socket.data.strapi && socket.data.strapi.user) {
								if (type === 'pong' || type === 'message') {
									await strapi
										.service('api::heartbeat.heartbeat')
										.updateHeartbeat(socket.data.strapi.user.id);
								}
							}
						});
						socket.on('join-room', (room) => {
							strapi.log.debug(`joining room ${room}`);
							const _ = socket.join(room);
						});
						socket.on('leave-room', (room) => {
							strapi.log.debug(`leaving room ${room}`);
							socket.leave(room);
						});

						socket.on(
							'join',
							async (user: { id: number; email: string; username: string }) => {
								if (!user || !user.email) return;
								strapi.log.debug(`user connected ${JSON.stringify(user)}`);
								if (user.email) {
									strapi.log.debug(`joining room ${user.email}`);
									await strapi
										.service('api::heartbeat.heartbeat')
										.updateHeartbeat(user.id);

									socket.data.strapi = {};
									socket.data.strapi.user = user;
									const _ = socket.join(user.email); // Adding the user to the group
								} else {
									strapi.log.debug('An error occurred');
								}
							}
						);
					},
				},
			],
		},
	},
	email: {
		config: {
			provider: 'strapi-provider-email-ses',
			providerOptions: {
				region: process.env.AWS_REGION || 'ap-southeast-2',
				credentials: fromContainerMetadata(),
			},
			settings: {
				defaultFrom: 'contact@choice-metrics.com',
				defaultReplyTo: 'contact@choice-metrics.com',
			},
		},
	},
	'soft-delete': {
		enabled: true,
	},
	'schemas-to-ts': {
		enabled: true,
	},
};
