import {
	IChoiceFormatData,
	IChoiceSortData,
	ICreateDefaultExperiment,
	ICreateDefaultExperimentPayload,
	ICreateExperimentPayload,
	IExperiment,
	IExperimentActiveSearch,
	IExperimentPayload,
} from 'types/Experiment';
import { IExperimentResult } from 'types/ExperimentResults';

import { baseAPI } from './baseAPI';

export const experimentAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		getExperiments: builder.query<IExperiment[], void>({
			query() {
				return {
					url: '/experiments',
					method: 'GET',
				};
			},
		}),
		getExperiment: builder.query<IExperiment, number>({
			query(id) {
				return {
					url: `/experiments/${id}`,
					method: 'GET',
				};
			},
			keepUnusedDataFor: 0,
		}),
		createExperiment: builder.mutation<IExperiment, ICreateExperimentPayload>({
			query(payload) {
				return {
					url: '/experiments',
					method: 'POST',
					body: payload,
				};
			},
		}),
		updateExperiment: builder.mutation<void, IExperimentPayload>({
			query(payload) {
				return {
					url: `/experiments/${payload.id}`,
					method: 'PUT',
					body: { data: payload },
				};
			},
		}),
		updateExperimentRunner: builder.mutation<void, IExperimentPayload>({
			query(payload) {
				return {
					url: `/experiments/${payload.id}/add-runner`,
					method: 'PUT',
					body: payload,
				};
			},
		}),
		deleteExperiment: builder.mutation<number[], number>({
			query(experimentId) {
				return {
					url: `/experiments/${experimentId}`,
					method: 'DELETE',
				};
			},
		}),
		getLatestExperimentResult: builder.query<IExperimentResult, number>({
			query(experimentId) {
				return {
					url: `/experiments/${experimentId}/latest-result`,
					method: 'GET',
				};
			},
			keepUnusedDataFor: 0,
		}),
		toggleFavourite: builder.mutation<void, number>({
			query(experimentId) {
				return {
					url: `/experiments/${experimentId}/favourite`,
					method: 'PUT',
				};
			},
		}),
		renameExperiment: builder.mutation<
			void,
			{ experimentId: number; name: string; folderId: number }
		>({
			query(payload) {
				return {
					url: `/experiments/${payload.experimentId}/rename`,
					method: 'PUT',
					body: { name: payload.name, folderId: payload.folderId },
				};
			},
		}),
		duplicateExperiment: builder.mutation<
			IExperiment,
			{ experimentId: number; folderId: number; name: string }
		>({
			query(payload) {
				return {
					url: `/experiments/${payload.experimentId}/duplicate`,
					method: 'POST',
					body: {
						name: payload.name,
						folderId: payload.folderId,
						experimentId: payload.experimentId,
					},
				};
			},
		}),
		getActiveSearches: builder.query<IExperimentActiveSearch[], void>({
			query() {
				return {
					url: '/experiments/active-searches',
					method: 'GET',
				};
			},
			keepUnusedDataFor: 0,
		}),
		createDefaultExperiment: builder.mutation<
			ICreateDefaultExperiment,
			ICreateDefaultExperimentPayload
		>({
			query(payload) {
				return {
					url: '/experiments/create-default',
					method: 'POST',
					body: payload,
				};
			},
		}),
		updateSetting: builder.mutation<
			void,
			{
				experimentId: number;
				format: IChoiceFormatData[];
				sort: IChoiceSortData[];
			}
		>({
			query(payload) {
				return {
					url: `/experiments/${payload.experimentId}/update-setting`,
					method: 'PUT',
					body: { format: payload.format, sort: payload.sort },
				};
			},
		}),
		loadSetting: builder.query<
			{
				format: IChoiceFormatData[];
				sort: IChoiceSortData[];
			},
			number
		>({
			query(experimentId) {
				return {
					url: `/experiments/${experimentId}/load-setting`,
					method: 'GET',
				};
			},
			keepUnusedDataFor: 0,
		}),
		getExperimentNamesByFolderId: builder.mutation<
			{ id: number; name: string }[],
			number
		>({
			query(folderId) {
				return {
					url: `/experiments/folder/${folderId}`,
					method: 'GET',
				};
			},
		}),
		moveExperimentToOtherFolder: builder.mutation<
			void,
			{ experimentId: number; folderId: number }
		>({
			query(payload) {
				return {
					url: `/experiment/move/`,
					method: 'POST',
					body: payload,
				};
			},
		}),
	}),
});

export const {
	useGetExperimentsQuery,
	useGetExperimentQuery,
	useCreateExperimentMutation,
	useUpdateExperimentMutation,
	useUpdateExperimentRunnerMutation,
	useDeleteExperimentMutation,
	useGetLatestExperimentResultQuery,
	useToggleFavouriteMutation,
	useRenameExperimentMutation,
	useDuplicateExperimentMutation,
	useGetActiveSearchesQuery,
	useUpdateSettingMutation,
	useLoadSettingQuery,
	useCreateDefaultExperimentMutation,
	useGetExperimentNamesByFolderIdMutation,
	useMoveExperimentToOtherFolderMutation,
} = experimentAPI;
