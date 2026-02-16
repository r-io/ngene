import axios from 'axios';

//NOTE: for now, future might want to extract all messages for i18n purposes
const ERROR_ENV_SCRIPT_API_URL_NOT_SET = 'SCRIPT_API_URL not set.';
const ERROR_ENV_NGENE_API_KEY_NOT_SET = 'NGENE_API_KEY not set.';

const runAsScheduler = process.env.IS_SCHEDULER === 'true';

const WriteErrorLog = async (
	experimentId: number,
	type: string,
	reason: string
) => {
	await strapi.entityService.create('api::log.log', {
		data: {
			data: reason,
			type,
			experiment: experimentId,
		},
	});
};

// Helper function to log experiment lifecycle events
const LogLifecycleEvent = async (
	experimentId: number,
	previousStatus: string,
	newStatus: string
) => {
	await strapi.entityService.create('api::log.log', {
		data: {
			data: `Experiment lifecycle event: Status changed from ${previousStatus} to ${newStatus}`,
			type: 'lifecycle',
			experiment: experimentId,
		},
	});
	strapi.log.info(
		`Experiment lifecycle event: Experiment ${experimentId} - Status changed from ${previousStatus} to ${newStatus}`
	);
};

const SetExperimentStatusToError = async (
	experimentId: number,
	previousStatus: string = 'unknown'
) =>
	await strapi.entityService
		.update('api::experiment.experiment', experimentId, {
			data: {
				status: 'error',
			},
		})
		.then(async (result) => {
			await LogLifecycleEvent(experimentId, previousStatus, 'error');
			return result;
		});

const SetExperimentStatusToPreparing = async (
	experimentId: number,
	previousStatus: string = 'unknown'
) =>
	await strapi.entityService
		.update('api::experiment.experiment', experimentId, {
			data: {
				status: 'preparing',
			},
		})
		.then(async (result) => {
			await LogLifecycleEvent(experimentId, previousStatus, 'preparing');
			return result;
		});

export default {
	async beforeUpdate(event) {
		const { id, status } = event.params.data;
		if (status === 'pending') {
			event.params.data.scriptStartTime = new Date();
			event.params.data.scriptEndTime = null;

			if (id) {
				const experiment = await strapi.db
					.query('api::experiment.experiment')
					.findOne({
						select: ['id', 'status'],
						populate: {
							// @ts-ignore
							results: {
								select: ['id'],
							},
						},
						where: { id },
					});

				if (experiment.results.length) {
					await strapi.db
						.query('api::experiment-result.experiment-result')
						.deleteMany({
							where: {
								id: { $in: experiment.results.map((item) => item.id) },
							},
						});
				}

				// Store previous status for lifecycle logging
				event.params.previousStatus = experiment.status;
			}
		} else if (
			['error', 'success', 'success_new', 'stopped', 'warning'].includes(status)
		) {
			const experiment = await strapi.db
				.query('api::experiment.experiment')
				.findOne({
					select: ['id', 'status'],
					where: { id },
				});

			// update the scriptEndTime if the status changed
			if (experiment.status !== status) {
				event.params.data.scriptEndTime = new Date();
			}

			if (id) {
				const experiment = await strapi.db
					.query('api::experiment.experiment')
					.findOne({
						select: ['id', 'status'],
						where: { id },
					});

				// Store previous status for lifecycle logging
				event.params.previousStatus = experiment.status;
			}
		}
	},

	async afterUpdate(event) {
		const { result, params } = event;
		const { id, status, script } = result;
		const previousStatus = params.previousStatus || 'unknown';

		// Log experiment lifecycle event for any status change
		if (previousStatus !== status && previousStatus !== 'unknown') {
			await LogLifecycleEvent(id, previousStatus, status);
		}

		if (!process.env.NGENE_SCRIPT_API) {
			strapi.log.error(ERROR_ENV_SCRIPT_API_URL_NOT_SET);
			await SetExperimentStatusToError(id, status);
			await WriteErrorLog(id, 'error', ERROR_ENV_SCRIPT_API_URL_NOT_SET);
			return;
		}
		if (!process.env.NGENE_API_KEY) {
			strapi.log.error(ERROR_ENV_NGENE_API_KEY_NOT_SET);
			await SetExperimentStatusToError(id, status);
			await WriteErrorLog(id, 'error', ERROR_ENV_NGENE_API_KEY_NOT_SET);
			return;
		}

		strapi.log.info(`Current Experiment ${id} changed status to ${status}`);

		if (status === 'pending') {
			try {
				const projectId = await strapi
					.service('api::experiment.experiment')
					.getProjectIdFromExperiment(id);

				const { users, license } = await strapi
					.service('api::project.project')
					.getHighestAccountLicenseFromProject(projectId);

				const isRunning = await strapi
					.service('api::experiment.experiment')
					.hasAnotherExperimentRunning(users, license === 'Advanced');

				if (isRunning) {
					await SetExperimentStatusToError(id, status);

					await WriteErrorLog(
						id,
						'error',
						license === 'Advanced'
							? 'The maximum limit for running multiple script has been reached'
							: 'Not allowed under the current license: Running multiple script'
					);
					return;
				}

				// Check number of services
				const serviceCount = await strapi
					.service('api::aws-manager.aws-manager')
					.getServiceCount();

				const runningExperimentCount = await strapi.db
					.query('api::experiment.experiment')
					.count({
						where: {
							status: {
								$in: ['loading', 'pending'],
							},
						},
					});

				const isEnough =
					serviceCount.strapiCount * 3 > runningExperimentCount &&
					serviceCount.scriptCount * 3 > runningExperimentCount;
				if (isEnough) {
					const parsedFile = await strapi
						.service('api::experiment.experiment')
						.parseFile(id, projectId, script);

					const data = {
						script,
						experimentId: id,
						advanced: license === 'Advanced' || license === 'Classroom',
						filename: parsedFile?.filename,
						file: parsedFile?.result,
					};

					await axios.post(process.env.NGENE_SCRIPT_API, data, {
						headers: {
							NgeneApiKey: process.env.NGENE_API_KEY,
						},
					});
				} else {
					await SetExperimentStatusToPreparing(id, status);
				}
			} catch (error) {
				strapi.log.debug(`Is Axios Error? ${axios.isAxiosError(error)}`);
				strapi.log.debug(`Error: ${JSON.stringify(error)}`);
				//might need to wrap it with PREFIX and timestamp like
				//`[Error] (${new Date().toISOString()}) {error.response.data}`
				const errorMessage: string = axios.isAxiosError(error)
					? error?.response?.data ?? 'Response null'
					: error;

				strapi.log.error(errorMessage);
				await SetExperimentStatusToError(id, status);
				await WriteErrorLog(id, 'error', errorMessage);
			}
		}

		try {
			const experiment = await strapi.entityService.findOne(
				'api::experiment.experiment',
				id,
				{
					populate: {
						folder: {
							populate: {
								project: {
									fields: ['id'],
									populate: {
										users: {
											fields: ['email'],
										},
									},
								},
							},
						},
					},
				}
			);

			const data: {
				message: string;
				experimentId: number;
				projectId: number;
				status: string;
				timestamp: number;
			} = {
				message: `Experiment ${experiment.name} status updated to ${status}`,
				experimentId: Number(experiment.id),
				projectId: Number(experiment.folder.project.id),
				status,
				timestamp: Date.now(),
			};

			const users = experiment.folder.project.users;
			if (experiment.status !== 'default' && !runAsScheduler)
				for (const user of users) {
					strapi.log.debug(
						`Sending experiment update to socket for ${user.email}`
					);
					strapi
						.service('api::socket.socket')
						.socketEmit('experiment-status', data, {
							room: user.email,
						});
				}
		} catch (error) {
			strapi.log.error(`ERROR HAPPENED ${error}`);
		}
	},
};
