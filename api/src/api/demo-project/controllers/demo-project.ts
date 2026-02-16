/**
 * demo-project controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController(
	'api::demo-project.demo-project',
	({ strapi }) => ({
		async find(ctx) {
			const { sorting } = ctx.query;

			try {
				const projects = await strapi.db
					.query('api::demo-project.demo-project')
					.findMany({
						select: ['id', 'name', 'updatedAt'],
						populate: {
							//@ts-ignore
							demo_folders: {
								select: ['id'],
								populate: {
									demo_experiments: {
										select: ['id', 'name', 'script', 'updatedAt'],
										sort: { updatedAt: 'desc' },
									},
								},
							},
						},
						orderBy: { updatedAt: 'desc' },
					});

				// Update updatedAt and sort based on the new updatedAt
				projects.forEach((project) => {
					if (project.demo_folders.length) {
						project.demo_folders.forEach((demoFolder) => {
							if (demoFolder.demo_experiments.length) {
								demoFolder.demo_experiments.forEach((demoExperiment) => {
									if (project.updatedAt < demoExperiment.updatedAt) {
										project.updatedAt = demoExperiment.updatedAt;
									}
								});
							}
						});
					}
				});
				projects.sort((a, b) =>
					(sorting ?? 'desc') === 'desc'
						? b.updatedAt.toString().localeCompare(a.updatedAt.toString())
						: a.updatedAt.toString().localeCompare(b.updatedAt.toString())
				);

				return ctx.send(projects, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},

		async getDemoProjects(ctx) {
			const { sorting } = ctx.query;

			try {
				const projects = await strapi.db
					.query('api::project.project')
					.findMany({
						select: ['id', 'name', 'updatedAt'],
						populate: {
							//@ts-ignore
							folders: {
								select: ['id'],
								populate: {
									experiments: {
										select: ['id', 'name', 'script', 'updatedAt'],
										sort: { updatedAt: 'desc' },
									},
								},
							},
						},
						orderBy: { updatedAt: 'desc' },
						where: {isDemoProject:true},
					});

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
					(sorting ?? 'desc') === 'desc'
						? b.updatedAt.toString().localeCompare(a.updatedAt.toString())
						: a.updatedAt.toString().localeCompare(b.updatedAt.toString())
				);

				return ctx.send(projects, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
		},

		async markAsDemoProject(ctx) {
			const userId = ctx.state.user.id;
			const {projectId,projectName} = ctx.request.body;

			try{
				const entry = await strapi.entityService.update('api::project.project',projectId,{
					data:{
						isDemoProject: true,
						users:[],
					}
				});
				return ctx.send({}, 200);
			} catch (error) {
				strapi.log.error(error);
				return ctx.send({ error }, 500);
			}
			
		},


		async duplicateproject(ctx) {
			const userId = ctx.state.user.id;
			const {demoProjectId,projectName} = ctx.request.body;

			// Fetch the project we want to copy and populate its components
			const project = await strapi.db
			.query('api::project.project').findOne({
				select:['id'],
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
					{id:demoProjectId},
					{isDemoProject:true},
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
					
					// TODO(Costas): review if sequential copy of results causes a dely in production
					// and revert back to async if so.
					// experiment.results.forEach((result) =>{
					// 	const { id, ...resultWithoutId } = result;
					// 	promises.push(
					// 		strapi.db.query('api::experiment-result.experiment-result').create({
					// 			data:{
					// 				...resultWithoutId,
					// 				experiment:newExperiment.id,
					// 			}
					// 		})
					// 	)
					// })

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

		async duplicate(ctx) {
			const userId = ctx.state.user.id;
			const { demoProjectId, projectName } = ctx.request.body;
			const demoProject = await strapi.db
				.query('api::demo-project.demo-project')
				.findOne({
					select: ['id'],
					populate: {
						// @ts-ignore
						demo_folders: {
							select: ['id', 'name'],
							populate: {
								demo_experiments: {
									select: ['id', 'name', 'script'],
								},
							},
						},
					},
					where: { id: demoProjectId },
				});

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

			for (const demoFolder of demoProject.demo_folders) {
				const newFolder = await strapi.db
					.query('api::experiment-folder.experiment-folder')
					.create({
						data: {
							name: demoFolder.name,
							project: newProject.id,
						},
					});

				demoFolder.demo_experiments.forEach((demoExperiment) => {
					promises.push(
						strapi.db.query('api::experiment.experiment').create({
							data: {
								name: demoExperiment.name,
								script: demoExperiment.script,
								folder: newFolder.id,
							},
						})
					);
				});
			}

			await Promise.all(promises);

			const project = await strapi.db.query('api::project.project').findOne({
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

			return { ...project };
		},
	})
);
