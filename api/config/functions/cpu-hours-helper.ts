import { GetKeys, GetValues } from '@strapi/types/dist/types/core/attributes';

export interface DateObject {
	date: Date;
	years?: number;
	months?: number;
	days?: number;
	hours?: number;
	minutes?: number;
	seconds?: number;
}

export const subtractFromDate = (dateObject: DateObject) => {
	const { date, years, months, days, hours, minutes, seconds } = dateObject;
	return new Date(
		date.getFullYear() - (years ?? 0),
		date.getMonth() - (months ?? 0),
		date.getDate() - (days ?? 0),
		date.getHours() - (hours ?? 0),
		date.getMinutes() - (minutes ?? 0),
		date.getSeconds() - (seconds ?? 0)
	);
};

export const createMissingAnalyticEntries = async () => {
	// remove all hours to 0 for a clean slate
	await strapi.db.query('api::user-analytic.user-analytic').updateMany({
		data: { cpu_week_hours: 0, cpu_month_hours: 0, cpu_year_hours: 0 },
		where: {
			cpu_year_hours: { $gt: 0 },
		},
	});

	// Create an analytics entry for any user who does not have one.
	const unAnalysedUsers = await strapi.entityService.findMany(
		'plugin::users-permissions.user',
		{
			populate: {
				user_analytic: true,
			},
			filters: {
				user_analytic: { id: { $null: true } },
			},
		}
	);

	if (unAnalysedUsers.length > 0) {
		// const createAnalyticsPromises = unAnalysedUsers.map(async (user) => {
		// Create user analytics entry
		const createAnalyticsPromises = [];
		for (const user of unAnalysedUsers) {
			const response = await strapi.entityService.create(
				'api::user-analytic.user-analytic',
				{
					data: {
						users_permissions_user: user.id,
					},
				}
			);
			createAnalyticsPromises.push(response);
		}

		// Await all promises
		await Promise.all(createAnalyticsPromises);
		strapi.log.debug('User analytic entries created');
	} else {
		strapi.log.debug('No user analytic entries created');
	}
};

export const getExperimentsFromDateTillCurrent = async (
	startDateISO: string
) => {
	strapi.log.debug('Number of experiments in the timeframe');

	const currentDate = new Date();
	const currentDateISO = currentDate.toISOString();
	strapi.log.debug('currentDateISO');
	strapi.log.debug(currentDateISO);
	strapi.log.debug('StartDateISO');
	strapi.log.debug(startDateISO);

	const experiments = await strapi.entityService.findMany(
		'api::experiment.experiment',
		{
			populate: {
				users_permissions_user: { populate: { user_analytic: true } },
				user_analytic: true,
			},
			filters: {
				scriptEndTime: {
					$gte: startDateISO,
					$lt: currentDateISO,
					$not: null,
				},
			},
			sort: {
				createdAt: 'desc',
			},
		}
	);

	strapi.log.debug(experiments.length);
	return experiments;
};

export const getExperimentsToBeRemoved = async () => {
	const currentDate = new Date();

	const oneYearAgo = new Date(currentDate);
	oneYearAgo.setDate(oneYearAgo.getDate() - 365);
	const oneYearAgoISO = oneYearAgo.toISOString();

	const oneYearOneDayAgo = new Date(currentDate);
	oneYearOneDayAgo.setDate(oneYearOneDayAgo.getDate() - 366);
	const oneYearOneDayAgoISO = oneYearOneDayAgo.toISOString();

	const experiments = await strapi.entityService.findMany(
		'api::experiment.experiment',
		{
			populate: {
				logs: true,
				users_permissions_user: { populate: { user_analytic: true } },
				user_analytic: true,
			},
			filters: {
				createdAt: {
					$gte: oneYearOneDayAgoISO,
					$lt: oneYearAgoISO,
				},
				$or: [
					{ logs: { data: { $contains: 'Started' } } },
					{ logs: { data: { $contains: 'Stopped' } } },
				],
			},
			sort: {
				createdAt: 'desc',
			},
		}
	);
	strapi.log.debug('Experiments with hours to be removed found');
	strapi.log.debug(experiments.length);
	return experiments;
};

export const findStartStopTimestamps = (
	logs: GetValues<'api::log.log', GetKeys<'api::log.log'>>[]
) => {
	// Take the experiment data from the logs of each experiment
	let start;
	let stop;
	let currLog: GetValues<'api::log.log', GetKeys<'api::log.log'>>;

	for (let i = 0; i < logs.length; i++) {
		currLog = logs[i];
		if (currLog.data.includes('Started')) {
			start = JSON.stringify(currLog.data);
			continue;
		}

		if (currLog.data.includes('Stopped')) {
			stop = JSON.stringify(currLog.data);
		}
	}

	if (!start || !stop) {
		// New and currently running experiments will not count towards the totals
		strapi.log.info('Experiment with no start or stop log found');
		return [];
	}

	return [start, stop];
};

export const convertTimestampToDateObj = (timestamp: string) => {
	// Split the date string into its components
	const dateString = timestamp;
	const [datePart, timePart] = dateString.split(' ');
	const [month, day, year] = datePart.split('/').map(Number);
	const [hour, minute, second] = timePart.split(':').map(Number);

	// Create a new Date object
	let date = new Date(year, month, day, hour, minute, second);
	return date;
};
export const extractTimeStampFromLogData = (timeStampLog: string) => {
	// Regular expression to match the timestamp format
	const patternString =
		'[0-9]{1,2}/[0-9]{1,2}/[0-9]{2,4} [0-9]{2}:[0-9]{2}:[0-9]{2}';
	const timestampRegex = RegExp(patternString);

	let matchArray = timeStampLog.match(timestampRegex);

	if (!matchArray) {
		strapi.log.debug('Error matching timestamp with regex');
		return [];
	}
	return matchArray;
};

export const updateCpuHours = async () => {
	const currentDate = new Date();

	const oneYearAgo = new Date(currentDate);
	oneYearAgo.setDate(oneYearAgo.getDate() - 365);

	// Format the dates in ISO string format
	const oneYearAgoISO = oneYearAgo.toISOString();

	// If a user does not have an analytics entry create one
	await createMissingAnalyticEntries();

	// Returns all experiments with logs started/stopped
	let experiments = await getExperimentsFromDateTillCurrent(oneYearAgoISO);

	// For every experiment we need to calculate the run time and assign it to a user
	for (const experiment of experiments) {
		// Each experiment has logs and the data contains the timestamps. e.g. experiment.logs[0].data
		strapi.log.info('Calculating experiment runtimes');

		if (!experiment.scriptStartTime || !experiment.scriptEndTime) {
			strapi.log.debug('No timestamp found for this experiment.');
			continue;
		}

		const startDate = new Date(experiment.scriptStartTime);
		const stopDate = new Date(experiment.scriptEndTime);

		if (startDate.getTime() > stopDate.getTime()) {
			strapi.log.debug('Invalid runtime: Start date is greater than Stop date');
			continue;
		}

		strapi.log.info('RunTime Calculated');
		const newHoursRun = parseFloat(
			((stopDate.getTime() - startDate.getTime()) / 3600000).toFixed(5)
		);

		// ignore if the runtime is more than 12 hours
		if (newHoursRun > 12) {
			strapi.log.debug('Runtime is more than 12 hours');
			continue;
		}

		// Now that we have the runtime classify it as within this week, month, year based on the current date

		let dateObj = {
			date: new Date(Date.now()),
			years: 0,
			months: 0,
			days: 0,
			hours: 0,
			minutes: 0,
			seconds: 0,
		};

		let addToWeek = 0.0;
		const oneWeekAgo = subtractFromDate({ ...dateObj, days: 7 });
		let addToMonth = 0.0;
		const oneMonthAgo = subtractFromDate({ ...dateObj, months: 1 });
		let addToYear = 0.0;
		const oneYearAgo = subtractFromDate({ ...dateObj, years: 1 });

		// Note when testing in strapi logs the date format for started/stopped is MM/DD/YYYY
		if (startDate > oneWeekAgo) {
			addToWeek = addToWeek + newHoursRun;
		}

		if (startDate > oneMonthAgo) {
			addToMonth = addToMonth + newHoursRun;
		}

		if (startDate > oneYearAgo) {
			addToYear = addToYear + newHoursRun;
		}

		// If the user has an analytics entry then we update it
		if (experiment.users_permissions_user?.user_analytic?.id) {
			const userAnalytics = await strapi.entityService.findOne(
				'api::user-analytic.user-analytic',
				experiment.users_permissions_user.user_analytic.id,
				{
					populate: {
						users_permissions_user: { populate: { user_analytic: true } },
					},
				}
			);

			let updatedCpuWeekHours = (userAnalytics.cpu_week_hours ?? 0) + addToWeek;
			let updatedCpuMonthHours =
				(userAnalytics.cpu_month_hours ?? 0) + addToMonth;
			let updatedCpuYearHours = (userAnalytics.cpu_year_hours ?? 0) + addToYear;

			// If any values become negative set them to 0.
			if (updatedCpuWeekHours < 0) {
				updatedCpuWeekHours = 0;
			}
			if (updatedCpuMonthHours < 0) {
				updatedCpuMonthHours = 0;
			}
			if (updatedCpuYearHours < 0) {
				updatedCpuYearHours = 0;
			}

			// If a user_analytic entry exists take it's current hours and add the new experiment hours to it
			try {
				const updateResult = await strapi.entityService.update(
					'api::user-analytic.user-analytic',
					experiment.users_permissions_user.user_analytic.id,
					{
						data: {
							cpu_week_hours: updatedCpuWeekHours,
							cpu_month_hours: updatedCpuMonthHours,
							cpu_year_hours: updatedCpuYearHours,
						},
					}
				);
				strapi.log.debug('Successfully updated user analytic hours');
				strapi.log.debug(JSON.stringify(updateResult));
			} catch (e) {
				strapi.log.debug('Failed to update user analytic hours');
				strapi.log.error(e);
			}
		} else {
			strapi.log.debug('No user analytics found needing update in experiment');
			strapi.log.debug(experiment.id);
		}
	}
};
