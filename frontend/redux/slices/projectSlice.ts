import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { IExperiment, IExperimentStatus } from 'types/Experiment';

export interface projectState {
	experiments: IExperiment[];
	activeExperiment: number;
	forceUpdatePollingStatus: boolean;
	forceUpdatePollingLog: boolean;
	lastOpened: {
		projectId: number;
		experimentId: number;
	}[];
}

const initialState: projectState = {
	experiments: [],
	activeExperiment: 1,
	forceUpdatePollingStatus: false,
	forceUpdatePollingLog: false,
	lastOpened: [],
};

const projectReducer = createSlice({
	name: 'project',
	initialState,
	reducers: {
		updateFavourite(state, action: PayloadAction<{ experimentId: number }>) {
			const payload = action.payload;
			const selectedExperimentIndex = state.experiments.findIndex(
				(experiment) => experiment.id === payload.experimentId
			);
			if (selectedExperimentIndex > -1) {
				state.experiments[selectedExperimentIndex].favourite =
					!state.experiments[selectedExperimentIndex].favourite;
			}
		},
		updateName(
			state,
			action: PayloadAction<{ experimentId: number; name: string }>
		) {
			const payload = action.payload;
			const selectedExperimentIndex = state.experiments.findIndex(
				(experiment) => experiment.id === payload.experimentId
			);
			if (selectedExperimentIndex > -1) {
				state.experiments[selectedExperimentIndex].name = payload.name;
			}
		},
		updateScript(
			state,
			action: PayloadAction<{ experimentId: number; script: string }>
		) {
			const payload = action.payload;
			const selectedExperimentIndex = state.experiments.findIndex(
				(experiment) => experiment.id === payload.experimentId
			);
			if (selectedExperimentIndex > -1) {
				state.experiments[selectedExperimentIndex].script = payload.script;
			}
		},
		updateExperiments(state, action: PayloadAction<IExperiment[]>) {
			const payload = action.payload;
			state.experiments = payload;
		},
		updatePolling(state, action: PayloadAction<boolean>) {
			state.forceUpdatePollingStatus = action.payload;
			state.forceUpdatePollingLog = action.payload;
		},
		updatePollingStatus(state, action: PayloadAction<boolean>) {
			state.forceUpdatePollingStatus = action.payload;
		},
		updatePollingLog(state, action: PayloadAction<boolean>) {
			state.forceUpdatePollingLog = action.payload;
		},
		updateStatus(
			state,
			action: PayloadAction<{ experimentId: number; status: IExperimentStatus }>
		) {
			const payload = action.payload;
			const selectedExperimentIndex = state.experiments.findIndex(
				(experiment) => experiment.id === payload.experimentId
			);
			if (selectedExperimentIndex > -1) {
				state.experiments[selectedExperimentIndex].status = payload.status;
			}
		},
		loadLastOpenedFromLocalStorage(state) {
			state.lastOpened = JSON.parse(
				localStorage.getItem('lastOpened') as string
			);
		},
		updateLastOpened(
			state,
			action: PayloadAction<{ projectId: number; experimentId: number }>
		) {
			if (!state.lastOpened) {
				state.lastOpened = [];
			}
			const payload = action.payload;
			let selected = state.lastOpened.find(
				(item) => item.projectId === payload.projectId
			);

			if (selected) {
				selected.experimentId = payload.experimentId;
			} else {
				state.lastOpened.push({
					projectId: payload.projectId,
					experimentId: payload.experimentId,
				});
			}
			localStorage.setItem('lastOpened', JSON.stringify(state.lastOpened));
		},
	},
});

export const {
	updateExperiments,
	updateScript,
	updateName,
	updateFavourite,
	updatePolling,
	updatePollingStatus,
	updatePollingLog,
	updateStatus,
	loadLastOpenedFromLocalStorage,
	updateLastOpened,
} = projectReducer.actions;
export default projectReducer.reducer;
