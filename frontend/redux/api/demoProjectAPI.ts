import { IDemoProject } from 'types/DemoProject';
import { IProject } from 'types/Project';

import { baseAPI } from './baseAPI';

export const demoProjectAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		getDemoProjects: builder.query<IDemoProject[], 'desc' | 'asc' | void>({
			query(sorting) {
				let sortingParam = `?sorting=${sorting}`;

				if (!sorting) sortingParam = '';
				return {
					url: `/demo-projects${sortingParam}`,
					method: 'GET',
				};
			},
			keepUnusedDataFor: 0,
		}),
		duplicateDemoProject: builder.mutation<
			IProject,
			{ demoProjectId: number; projectName: string }
		>({
			query(payload) {
				return {
					url: `/demo-projects/duplicate`,
					method: 'POST',
					body: payload,
				};
			},
		}),

		duplicateDeepCopyDemoProjects: builder.mutation<IProject,{ demoProjectId: number; projectName: string }>({
			query(payload){
				return {
					url: `/demo-projects/duplicate-project`,
					method: `POST`,
					body:	payload,
				}
			}
		}),

		markAsDemoProject: builder.mutation<IProject,{ projectId: number;}>({
			query(payload){
				return {
					url: `/demo-projects/make-demo`,
					method: `POST`,
					body:	payload,
				}
			}
		}),

		getMarkedAsDemoProjects: builder.mutation<IProject[],{}>({
			query(payload){
				return {
					url: `/demo-projects/get-demo-projects`,
					method: `POST`,
					body:	payload,
				}
			}
		}),
	}),
});

export const { 
	useGetDemoProjectsQuery, 
	useGetMarkedAsDemoProjectsMutation,
	useMarkAsDemoProjectMutation,
	useDuplicateDemoProjectMutation ,
	useDuplicateDeepCopyDemoProjectsMutation,
} = demoProjectAPI;
