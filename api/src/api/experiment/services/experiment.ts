/**
 * experiment service
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreService(
	'api::experiment.experiment',
	() => ({
		async getProjectIdFromExperiment(experimentId) {
			const experiment = await strapi.db
				.query('api::experiment.experiment')
				.findOne({
					select: ['id'],
					populate: {
						// @ts-ignore
						folder: {
							select: ['id'],
							populate: {
								project: {
									select: ['id'],
								},
							},
						},
					},
					where: {
						id: experimentId,
					},
				});

			return experiment.folder.project.id;
		},

		async hasAnotherExperimentRunning(userIds, isAdvanced): Promise<boolean> {
			// Get the number of running scripts for this user
			const experimentCount = await strapi.db
				.query('api::experiment.experiment')
				.count({
					where: {
						status: {
							$in: ['loading', 'stopping'],
						},
						folder: {
							project: {
								users: {
									id: {
										$in: userIds,
									},
								},
							},
						},
					},
				});

			// Return true for:
			// Advanced user: 3 running scripts
			// Non-avanced user: 1 running script
			return isAdvanced ? experimentCount >= 3 : experimentCount >= 1;
		},

		async parseFile(experimentId, projectId, script) {
			const hasEval = script.includes(';eval');
			const hasStart = script.includes(';start');
			const hasMfederov =
				script.includes('mfederov') && script.includes('candidates');
			const hasMfedorov =
				script.includes('mfedorov') && script.includes('candidates');

			let filePath = '';
			if (hasEval) {
				const evalLine = script.substring(
					script.indexOf(';eval'),
					script.indexOf(';', script.indexOf(';eval') + 1)
				);
				filePath = evalLine.substring(evalLine.indexOf('=') + 1).trim();
			} else if (hasStart) {
				const startLine = script.substring(
					script.indexOf(';start'),
					script.indexOf(';', script.indexOf(';start') + 1)
				);
				filePath = startLine.substring(startLine.indexOf('=') + 1).trim();
			} else if (hasMfederov) {
				const mfederovLine = script.substring(
					script.indexOf('(', script.indexOf('mfederov')) + 1,
					script.indexOf(')', script.indexOf('mfederov'))
				);
				filePath = mfederovLine.substring(mfederovLine.indexOf('=') + 1).trim();
			} else if (hasMfedorov) {
				const mfedorovLine = script.substring(
					script.indexOf('(', script.indexOf('mfedorov')) + 1,
					script.indexOf(')', script.indexOf('mfedorov'))
				);
				filePath = mfedorovLine.substring(mfedorovLine.indexOf('=') + 1).trim();
			} else {
				return null;
			}

			const filePathSplitted = filePath.split('\\');

			let folderId = null;
			let folderName = null;
			let experimentName = null;
			if (filePathSplitted.length === 1) {
				[experimentName] = filePathSplitted;
				folderId = (
					await strapi.db
						.query('api::experiment-folder.experiment-folder')
						.findOne({
							select: ['id'],
							where: {
								experiments: {
									id: experimentId,
								},
							},
						})
				).id;
			} else {
				[folderName, experimentName] = filePathSplitted;
			}

			const folderParam = folderId ? { id: folderId } : { name: folderName };

			const experiment = await strapi.db
				.query('api::experiment.experiment')
				.findOne({
					select: ['id'],
					where: {
						name: experimentName,
						folder: {
							...folderParam,
							project: {
								id: projectId,
							},
						},
					},
				});

			if (!experiment) {
				return null;
			}

			const experimentResult = await strapi.db
				.query('api::experiment-result.experiment-result')
				.findOne({
					select: ['id', 'data'],
					where: {
						experiment: {
							id: experiment.id,
						},
					},
					orderBy: { id: 'desc' },
				});

			const propertyResult = await strapi
				.service('api::experiment-result.experiment-result')
				.getProperty(
					experimentResult.data.PropertyResults.find(
						(pr) => pr.Name === 'Choice Tasks'
					)
				);

			if (!propertyResult || !propertyResult.Data) {
				return null;
			}

			let ngd = '';
			const keys = Object.keys(propertyResult.Data[0]);
			ngd += 'Design\t';
			keys.map((key) => {
				ngd += key + '\t';
			});
			ngd += '\r\n';

			propertyResult.Data.map((prd) => {
				ngd += '1\t';
				keys.map((key) => {
					ngd += prd[key] + '\t';
				});
				ngd += '\r\n';
			});

			ngd += '||||||||||\r\n';
			ngd += script;

			return {
				filename: filePath,
				result: ngd,
			};
		},

		async getActivityCount() {
			const oneHour = 60 * 60 * 1000;
			const oneHourAgo = new Date(new Date().getTime() - oneHour);

			const count = await strapi.db
				.query('plugin::users-permissions.user')
				.count({
					where: {
						$or: [
							{
								projects: {
									folders: {
										experiments: {
											updatedAt: {
												$gt: oneHourAgo,
											},
										},
									},
								},
							},
							{
								projects: {
									folders: {
										experiments: {
											status: 'loading',
										},
									},
								},
							},
						],
					},
				});

			return count;
		},
		async getExperimentNamesByFolderId(folderId) {
			const experiments = await strapi.db
				.query('api::experiment.experiment')
				.findMany({
					select: ['id', 'name'],
					where: {
						folder: folderId,
					},
				});

			return experiments;
		},

		async stopScriptRunningTooLong() {
			const twelveHours = 12 * 60 * 60 * 1000;
			const twelveHoursAgo = new Date(new Date().getTime() - twelveHours);

			await strapi.db.query('api::experiment.experiment').updateMany({
				data: { status: 'stopped' },
				where: {
					status: {
						$in: ['stopping', 'loading'],
					},
					scriptStartTime: {
						$lt: twelveHoursAgo,
					},
				},
			});
		},
	})
);
