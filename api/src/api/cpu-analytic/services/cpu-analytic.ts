/**
 * cpu-analytic service
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreService(
	'api::cpu-analytic.cpu-analytic',
	() => ({
		async updateCpuAnalytics() {
			// Gt today's date
			const today = new Date();
			today.setHours(0, 0, 0, 0);

			// get the latest of the analytics
			const latest = await strapi.db
				.query('api::cpu-analytic.cpu-analytic')
				.findOne({
					orderBy: {
						date: 'desc',
					},
				});

			// Get the date of the next date to be updated
			// default is 1st January 2025
			let selectedDate = new Date('2025-01-01');
			if (latest) {
				selectedDate = new Date(
					new Date(latest.date).getTime() + 24 * 60 * 60 * 1000
				);
			}

			// If the date to be processed is today, then do not process
			if (selectedDate.getTime() >= today.getTime()) {
				return false;
			}

			// Just get the day after the date to be processed
			const dayAfterSelectedDate = new Date(
				selectedDate.getTime() + 24 * 60 * 60 * 1000
			);

			// Get all the experiments for the selected date
			const experiments = await strapi.db
				.query('api::experiment.experiment')
				.findMany({
					select: ['scriptStartTime', 'scriptEndTime'],
					where: {
						scriptStartTime: {
							$gte: selectedDate,
							$lt: dayAfterSelectedDate,
						},
					},
				});

			// Loop and get all the hours
			let totalHours = 0;
			for (const experiment of experiments) {
				const startTime = new Date(experiment.scriptStartTime).getTime();
				const endTime = new Date(experiment.scriptEndTime).getTime();
				const span = (endTime - startTime) / (60 * 60 * 1000);
				totalHours += span;
			}

			// Insert a new Cpu Analytic
			return await strapi.db.query('api::cpu-analytic.cpu-analytic').create({
				data: {
					date: selectedDate,
					count: experiments.length, // TODO: New ticket on getting the count for this specific date
					total_hours: totalHours,
				},
			});
		},
	})
);
