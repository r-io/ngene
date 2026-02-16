const runAsScheduler = process.env.IS_SCHEDULER === "true";

export default {
	async afterCreate(event) {
		let experimentId = event.result?.experiment?.id;
		let log = event.result;
		if (!experimentId) {
			log = await strapi.entityService.findOne(
				'api::log.log',
				event.result.id,
				{ populate: { experiment: { fields: ['id'] } } }
			);
			experimentId = log.experiment.id;
		}

		if (!log.data.includes('<html>')) {
			// @ts-ignore
			strapi.service('api::socket.socket').socketEmit('created-log', log, {
				room: `experiment-${experimentId}`,
			});
		}
	},
	async afterUpdate(event) {
		let experimentId = event.result?.experiment?.id;
		let log = event.result;
		if (!experimentId) {
			log = await strapi.entityService.findOne(
				'api::log.log',
				event.result.id,
				{ populate: { experiment: { fields: ['id'] } } }
			);
			experimentId = log.experiment.id;
		}

    strapi.service('api::socket.socket').socketEmit('updated-log', log, {
      room: `experiment-${experimentId}`,
    });
	},
};
