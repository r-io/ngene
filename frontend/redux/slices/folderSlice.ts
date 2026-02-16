import { PayloadAction, createSlice } from '@reduxjs/toolkit';

export interface folderState {
	openFolderIds: number[];
}

const initialState: folderState = {
	openFolderIds: [],
};

const folderReducer = createSlice({
	name: 'folder',
	initialState,
	reducers: {
		loadFromLocalStorage(state) {
			state.openFolderIds = JSON.parse(
				localStorage.getItem('openFolderIds') as string
			);
		},
		toggleOpenFolderId(
			state,
			action: PayloadAction<{ folderId: number; forceOpen?: boolean }>
		) {
			if (!state.openFolderIds) {
				state.openFolderIds = [];
			}
			const payload = action.payload;
			const index = state.openFolderIds.indexOf(payload.folderId);
			if (index > -1) {
				if (!payload.forceOpen) {
					state.openFolderIds.splice(index, 1);
				}
			} else {
				state.openFolderIds.push(payload.folderId);
			}
			localStorage.setItem(
				'openFolderIds',
				JSON.stringify(state.openFolderIds)
			);
		},
	},
});

export const { loadFromLocalStorage, toggleOpenFolderId } =
	folderReducer.actions;
export default folderReducer.reducer;
