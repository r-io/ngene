import {
	IExperimentResult,
	IExperimentResultProperty,
} from 'types/ExperimentResults';

import { baseAPI } from './baseAPI';

export const experimentResultAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		getExperimentResult: builder.query<IExperimentResult, number>({
			query(id) {
				return {
					url: `/experiment-results/${id}`,
					method: 'GET',
				};
			},
		}),
		getExperimentResultProperty: builder.mutation<
			IExperimentResultProperty,
			{ experimentResultId: number; propertyId: number }
		>({
			query(payload) {
				return {
					url: `/experiment-result/${payload.experimentResultId}/property/${payload.propertyId}`,
					method: 'GET',
				};
			},
		}),
	}),
});

export const {
	useGetExperimentResultQuery,
	useGetExperimentResultPropertyMutation,
} = experimentResultAPI;
