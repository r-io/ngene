const runAsScheduler = process.env.IS_SCHEDULER === "true";

export default {
	async afterCreate(event) {
		let experimentId = event.result?.experiment?.id;
		let experimentResult = event.result;
		if (!experimentId) {
			experimentResult = await strapi.entityService.findOne(
				'api::experiment-result.experiment-result',
				event.result.id,
				{ populate: { experiment: { fields: ['id'] } } }
			);
			experimentId = experimentResult.experiment.id;
		}

		const modelAverageProperty = experimentResult.data?.PropertyResults?.find(
			(propertyResult) => propertyResult.PropertyId === 'ModelAverage'
		);

		if (modelAverageProperty) {
			await strapi
				.service('api::experiment-result.experiment-result')
				.loadProperties([modelAverageProperty]);
		}

    strapi.service('api::socket.socket').socketEmit('created-experiment-result', experimentResult, {
      room: `experiment-${experimentId}`,
    });
	},
	async afterUpdate(event) {
		let experimentId = event.result?.experiment?.id;
		let experimentResult = event.result;
		if (!experimentId) {
			experimentResult = await strapi.entityService.findOne(
				'api::experiment-result.experiment-result',
				event.result.id,
				{ populate: { experiment: { fields: ['id'] } } }
			);
			experimentId = experimentResult.experiment.id;
		}

		const modelAverageProperty = experimentResult.data.PropertyResults.find(
			(propertyResult) => propertyResult.PropertyId === 'ModelAverage'
		);

		if (modelAverageProperty) {
			await strapi
				.service('api::experiment-result.experiment-result')
				.loadProperties([modelAverageProperty]);
		}

    if (!runAsScheduler) {
        // @ts-ignore
      strapi.service('api::socket.socket').socketEmit('updated-experiment-result', experimentResult, {
        room: `experiment-${experimentId}`,
      });
    }
	},
};
