/**
 * project controller
 */

import { factories } from '@strapi/strapi';
import axios from 'axios';
import xlsx from 'node-xlsx';
import Papa from 'papaparse';

import { ExperimentFolder_Plain } from '../../experiment-folder/content-types/experiment-folder/experiment-folder';
import { Experiment_Plain } from '../../experiment/content-types/experiment/experiment';
import { Project_Plain } from '../content-types/project/project';

interface Result {
	[key: string]: any;
	PropertyResults: any[];
}

export default factories.createCoreController(
	'api::project.project',
	({ strapi }) => ({
		async create(ctx) {
			const { data } = ctx.request.body;

			const project = await strapi.entityService.create(
				'api::project.project',
				{ data }
			);

			return project;
		},

		async findOne(ctx) {
			const { id } = ctx.params;

			if (!id) {
				return ctx.send({ message: 'project not found' }, 404);
			}

			try {
				const project: Project_Plain = await strapi.entityService.findOne(
					'api::project.project',
					id,
					{
						fields: ['id', 'name'],
						populate: {
							folders: {
								fields: ['id', 'name'],
								populate: {
									experiments: {
										fields: [
											'id',
											'name',
											'status',
											'type',
											'favourite',
											'name',
											'script',
											'evaluation',
											'invalidDesigns',
										],
									},
								},
							},
						},
					}
				);

				return ctx.send(project, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},

		async find(ctx) {
			try {
				const userId = ctx.state.user.id;

				const projects = (await strapi.entityService.findMany(
					'api::project.project',
					{
						fields: ['id', 'name', 'updatedAt'],
						filters: {
							users: {
								id: userId,
							},
						},
						populate: {
							folders: {
								fields: ['id', 'name'],
								populate: {
									experiments: {
										fields: ['id', 'name', 'updatedAt'],
									},
								},
							},
						},
						sort: { updatedAt: 'desc' },
						start: 0,
						limit: 20,
					}
				)) as Project_Plain[];

				// Update updatedAt and sort based on the new updatedAt
				projects.forEach((project) => {
					if (project.folders.length) {
						project.folders.forEach((folder) => {
							if (folder.experiments.length) {
								folder.experiments.forEach((experiment) => {
									if (project.updatedAt < experiment.updatedAt) {
										project.updatedAt = experiment.updatedAt;
									}
								});
							}
						});
					}
				});
				projects.sort((a, b) =>
					(ctx.query.sorting ?? 'desc') === 'desc'
						? b.updatedAt.toString().localeCompare(a.updatedAt.toString())
						: a.updatedAt.toString().localeCompare(b.updatedAt.toString())
				);

				return ctx.send(projects, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},

		async delete(ctx) {
			const { id } = ctx.params;
			try {
				// Delete Experiments
				const experiments: Experiment_Plain[] = await strapi.db
					.query('api::experiment.experiment')
					.findMany({
						select: ['id'],
						where: {
							folder: {
								project: {
									id,
								},
							},
						},
					});
				const experimentIds = experiments.map((e) => e.id);
				for (const experimentId of experimentIds) {
					await strapi.entityService.delete(
						'api::experiment.experiment',
						experimentId
					);
				}

				// Delete Folders
				const folders: ExperimentFolder_Plain[] = await strapi.db
					.query('api::experiment-folder.experiment-folder')
					.findMany({
						select: ['id'],
						where: {
							project: {
								id,
							},
						},
					});
				const folderIds = folders.map((e) => e.id);
				for (const folderId of folderIds) {
					await strapi.entityService.delete(
						'api::experiment-folder.experiment-folder',
						folderId
					);
				}

				// Delete Project
				await strapi.entityService.update('api::project.project',id,{
					data:{
						isDemoProject:false,
					}
				});
				await strapi.entityService.delete('api::project.project', id);

				return ctx.send({ success: true }, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},

		async duplicate(ctx) {
			const userId = ctx.state.user.id;
			const {projectId,projectName} = ctx.request.body;

			// Fetch the project we want to copy and populate its components
			const project = await strapi.db
			.query('api::project.project').findOne({
				select:['id','name'],
				populate: {
					folders: {
						populate: {
							experiments: {
								populate: {
									results: true,
									format: true,
									sort: true,
								}
							}
						}
					}
				},
				where: 
				
				{$and: [
					{id:projectId},
					],
				}
				

			});

			// Create the copy which is a new project
			const newProject = await strapi.entityService.create(
				'api::project.project',
				{
					data: {
						name: projectName,
						users: [userId],
					},
				}
			);

			const promises = [];

			// Create a folder for each folder that exists in the original project
			for (const folder of project.folders) {
				const newFolder = await strapi.db
					.query('api::experiment-folder.experiment-folder')
					.create({
						data: {
							name: folder.name,
							project: newProject.id,
						},
					});

				// Copy all the experiments that are in the original folder and 
				// link them to thhe newFolder
				for (const experiment of folder.experiments){

					const { id, results, ...experimentWithoutId } = experiment;

					const newExperiment = await strapi.db.query('api::experiment.experiment').create({
						data: {
							...experimentWithoutId,
							folder: newFolder.id,
							format: experiment.format,
							sort: experiment.sort,
						},
					});

					for(const result of experiment.results){
						const { id, ...resultWithoutId } = result;
						strapi.db.query('api::experiment-result.experiment-result').create({
							data:{
								...resultWithoutId,
								experiment:newExperiment.id,
							}
						})
					}

				};

			}

			// await Promise.all(promises);

			const deepCopiedProject = await strapi.db.query('api::project.project').findOne({
				select: ['id', 'name'],
				populate: {
					// @ts-ignore
					folders: {
						select: ['id'],
						populate: {
							experiments: {
								select: ['id'],
							},
						},
					},
				},
				where: { id: newProject.id },
			});

			return { ...deepCopiedProject };

		},

		async openFile(ctx) {
			try {
				const { name, file, extension, projectId, folderId } = ctx.request.body;

				const folder = folderId
					? await strapi.entityService.findOne(
							'api::experiment-folder.experiment-folder',
							folderId
					  )
					: await strapi.entityService.create(
							'api::experiment-folder.experiment-folder',
							{
								data: {
									project: projectId,
									name: 'My Folder',
								},
							}
					  );

				if (extension === 'ngs') {
					const content = Buffer.from(file, 'base64').toString('ascii');

					const experiment = await strapi.entityService.create(
						'api::experiment.experiment',
						{
							data: {
								script: content,
								name,
								folder: folder.id,
								status: 'default',
							},
						}
					);

					return ctx.send(
						{
							action: 'experiment',
							experiment,
							folder,
						},
						200
					);
				}else if(extension == 'csv'){
					const content = Buffer.from(file, 'base64');
					const textContent = content.toString('utf-8');

					let sheetsResults:any[][]= [];
					Papa.parse(textContent,
							{
								header:true,
								complete:(results)=>{
									const data: any[] = results.data;
									sheetsResults = results.data;
								}
							}
						);

					const experiment = await strapi.entityService.create(
						'api::experiment.experiment',
						{
							data: {
								script: '',
								name,
								folder: folder.id,
								status: 'default',
								type: 'result',
							},
						}
					);

					const result: Result = {
						PropertyResults: [],
					};

					let index = 0;
					const keys = sheetsResults[0];

					if (Object.keys(keys)[0].trim().toLowerCase() === 'choice situation') {
		
						const data = [];
					
						sheetsResults.forEach((values, outerIndexValue) => {
							const row = {};
							Object.keys(keys).forEach(
								(key, indexValue) => {
									row[key] = values[key];										
								}
							);
							
							data.push(row);
						});

						result.PropertyResults.push(
							await strapi
								.service('api::experiment-result.experiment-result')
								.preparePropertyResultParent(index, name)
						);

						result.PropertyResults.push(
							await strapi
								.service('api::experiment-result.experiment-result')
								.preparePropertyResultChild(index, data, experiment.id)
						);
		
					}

					await strapi.entityService.create(
						'api::experiment-result.experiment-result',
						{
							data: {
								experiment: experiment.id,
								data: result,
							},
						}
					);

					return ctx.send(
						{
							action: 'result',
							experiment,
							folder,
						},
						200
					);
				}
				
				else if (extension === 'xlsx' || extension === 'xls') {
					const content = Buffer.from(file, 'base64');
					const sheets = xlsx.parse(content);

					const experiment = await strapi.entityService.create(
						'api::experiment.experiment',
						{
							data: {
								script: '',
								name,
								folder: folder.id,
								status: 'default',
								type: 'result',
							},
						}
					);

					const result: Result = {
						PropertyResults: [],
					};

					let index = 1;
					for (const sheet of sheets) {
						const keys = sheet.data[0];

						if (keys[0].trim().toLowerCase() === 'choice situation') {
							const name = sheet.name.toLowerCase().endsWith(' | choice tasks')
								? sheet.name.substring(0, sheet.name.length - 15)
								: sheet.name;

							const data = [];
							sheet.data.shift();
							sheet.data.forEach((values, indexValue) => {
								const row = {};
								keys.forEach(
									(key, indexValue) => (row[key] = values[indexValue])
								);
								data.push(row);
							});

							result.PropertyResults.push(
								await strapi
									.service('api::experiment-result.experiment-result')
									.preparePropertyResultParent(index, name)
							);
							index++;

							result.PropertyResults.push(
								await strapi
									.service('api::experiment-result.experiment-result')
									.preparePropertyResultChild(index, data, experiment.id)
							);
							index++;
						}
					}

					await strapi.entityService.create(
						'api::experiment-result.experiment-result',
						{
							data: {
								experiment: experiment.id,
								data: result,
							},
						}
					);

					return ctx.send(
						{
							action: 'result',
							experiment,
							folder,
						},
						200
					);
				} else if (extension === 'ngd') {
					const content = Buffer.from(file, 'base64').toString('ascii');

					let splittedContent = content.split('||||||||||\r\n');
					if (splittedContent.length < 2) {
						splittedContent = content.split('||||||||||\n');
					}

					const experiment = await strapi.entityService.create(
						'api::experiment.experiment',
						{
							data: {
								script: splittedContent[1],
								name,
								folder: folder.id,
								status: 'default',
							},
						}
					);

					try {
						const data = {
							content,
							experimentId: experiment.id,
						};

						await axios.post(`${process.env.NGENE_SCRIPT_API}/ngd`, data, {
							headers: {
								NgeneApiKey: process.env.NGENE_API_KEY,
							},
						});
					} catch (error) {
						strapi.log.debug(`Is Axios Error? ${axios.isAxiosError(error)}`);
						strapi.log.debug(`Error: ${JSON.stringify(error)}`);
						const errorMessage: string = axios.isAxiosError(error)
							? error.response.data
							: error;
						strapi.log.error(errorMessage);
					}

					return ctx.send(
						{
							action: 'experiment',
							experiment,
							folder,
						},
						200
					);
				}
				// TODO: Do something for other file extension

				return ctx.send({ status: 'OK' }, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},

		async experimentStatus(ctx) {
			const { projectId } = ctx.params;
			try {
				const experiments = await strapi.db
					.query('api::experiment.experiment')
					.findMany({
						select: ['id', 'status'],
						where: {
							folder: {
								project: {
									id: projectId,
								},
							},
						},
					});

				return ctx.send(experiments, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},

		async renameProject(ctx) {
			const { id } = ctx.params;
			const { name } = ctx.request.body;
			try {
				const result = await strapi.db.query('api::project.project').update({
					where: { id },
					data: {
						name,
					},
				});

				return result;
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},
	})
);
