import {
	ICreateExperimentFolderPayload,
	IExperimentFolder,
} from 'types/ExperimentFolder';
import { baseAPI } from './baseAPI';

export const experimentFolderAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		createExperimentFolder: builder.mutation<
			IExperimentFolder,
			ICreateExperimentFolderPayload
		>({
			query(payload) {
				return {
					url: `/experiment-folder/${payload.projectId}/create-folder`,
					method: 'POST',
					body: payload,
				};
			},
		}),
		renameFolder: builder.mutation<
			void,
			{ folderId: number; name: string; projectId: number }
		>({
			query(payload) {
				return {
					url: `/experiment-folder/${payload.folderId}/rename-folder`,
					method: 'PUT',
					body: { name: payload.name, projectId: payload.projectId },
				};
			},
		}),
		deleteExperimentFolder: builder.mutation<number[], number>({
			query(experimentId) {
				return {
					url: `/experiment-folder/${experimentId}`,
					method: 'DELETE',
				};
			},
		}),
	}),
});

export const {
	useCreateExperimentFolderMutation,
	useRenameFolderMutation,
	useDeleteExperimentFolderMutation,
} = experimentFolderAPI;
