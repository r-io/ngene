import {
	IOpenFileProjectPayload,
	IOpenFileProjectResponse,
	IProject,
	IProjectExperimentStatusResponse,
	IProjectPayload,
} from 'types/Project';

import { baseAPI } from './baseAPI';

export const projectAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		getProjects: builder.query<IProject[], 'desc' | 'asc' | void>({
			query(sorting) {
				let sortingParam = `?sorting=${sorting}`;

				if (!sorting) sortingParam = '';
				return {
					url: `/projects${sortingParam}`,
					method: 'GET',
				};
			},
			keepUnusedDataFor: 0,
		}),
		getProject: builder.query<IProject, number>({
			query(id) {
				return {
					url: `/projects/${id}`,
					method: 'GET',
				};
			},
		}),
		createProject: builder.mutation<IProject, IProjectPayload>({
			query(payload) {
				return {
					url: '/projects',
					method: 'POST',
					body: { data: payload },
				};
			},
		}),
		duplicateProject: builder.mutation<void, { projectId: number; projectName: string } >({
			query(payload) {
				return {
					url: '/project/duplicate',
					method: 'POST',
					body: payload
				};
			},
		}),
		updateProject: builder.mutation<void, IProjectPayload>({
			query(payload) {
				return {
					url: `/projects/${payload.id}`,
					method: 'PUT',
					body: { data: payload },
				};
			},
		}),
		deleteProject: builder.mutation<void, number>({
			query(projectId) {
				return {
					url: `/projects/${projectId}`,
					method: 'DELETE',
				};
			},
		}),
		openFile: builder.mutation<
			IOpenFileProjectResponse,
			IOpenFileProjectPayload
		>({
			query(payload) {
				return {
					url: '/project/open',
					method: 'POST',
					body: payload,
				};
			},
		}),
		projectExperimentStatus: builder.mutation<
			IProjectExperimentStatusResponse,
			number
		>({
			query(projectId) {
				return {
					url: `/project/${projectId}/experiment-status`,
					method: 'GET',
				};
			},
		}),
		renameProject: builder.mutation<void, { projectId: number; name: string }>({
			query(payload) {
				return {
					url: `/project/${payload.projectId}/rename`,
					method: 'PUT',
					body: { name: payload.name },
				};
			},
		}),
	}),
});

export const {
	useGetProjectsQuery,
	useGetProjectQuery,
	useLazyGetProjectQuery,
	useCreateProjectMutation,
	useUpdateProjectMutation,
	useDeleteProjectMutation,
	useOpenFileMutation,
	useProjectExperimentStatusMutation,
	useRenameProjectMutation,
	useDuplicateProjectMutation,
} = projectAPI;
