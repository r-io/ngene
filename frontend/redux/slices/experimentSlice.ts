import { PayloadAction, createSlice } from '@reduxjs/toolkit';

export interface ExperimentState {
	evaluation?: number;
	invalidDesigns?: number;
}

const initialState: Partial<ExperimentState> = {};

const experimentSlice = createSlice({
	name: 'experiment',
	initialState,
	reducers: {
		setExperiment(state, action: PayloadAction<ExperimentState>) {
			const payload = action.payload;
			state.evaluation = payload?.evaluation;
			state.invalidDesigns = payload?.invalidDesigns;
		},
	},
});

export const { setExperiment } = experimentSlice.actions;
export default experimentSlice.reducer;
