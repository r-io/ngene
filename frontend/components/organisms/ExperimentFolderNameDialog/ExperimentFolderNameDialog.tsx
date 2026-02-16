import NameDialog from 'components/molecules/NameDialog';
import React, { useEffect, useState } from 'react';
import {
	useCreateExperimentFolderMutation,
	useRenameFolderMutation,
} from 'redux/api/experimentFolderAPI';
import { toggleOpenFolderId } from 'redux/slices/folderSlice';

import { useAppDispatch } from 'redux/hooks';
interface IExperimentFolderNameDialog {
	projectId: number;
	folderId?: number;
	folderName?: string;
	onCloseDialog: () => void;
	onRefetch: () => void;
}

const ExperimentFolderNameDialog: React.FC<IExperimentFolderNameDialog> = ({
	projectId,
	folderId,
	folderName = '',
	onCloseDialog,
	onRefetch,
}) => {
	const [createExperimentFolder, { data, isSuccess, error: createError }] =
		useCreateExperimentFolderMutation();
	const [renameFolder, { isSuccess: renameIsSuccess, error: renameError }] =
		useRenameFolderMutation();
	const [error, setError] = useState('');

	const dispatch = useAppDispatch();

	const handleSubmit = (name: string) => {
		if (folderId) {
			renameFolder({
				folderId,
				name,
				projectId,
			});
		} else {
			createExperimentFolder({
				projectId,
				name,
			});
		}
	};

	// If data returns with a folder id after creating the folder
	useEffect(() => {
		if (data?.id != null) {
			dispatch(toggleOpenFolderId({ folderId: data!.id, forceOpen: true }));
		}
	});

	useEffect(() => {
		if (isSuccess || renameIsSuccess) {
			onRefetch();
			onCloseDialog();
		}
	}, [isSuccess, onRefetch, onCloseDialog, renameIsSuccess]);

	useEffect(() => {
		if (renameError) {
			//@ts-ignore
			setError(renameError.data.error);
		}
	}, [renameError]);

	useEffect(() => {
		if (createError) {
			//@ts-ignore
			setError(createError.data.error);
		}
	}, [createError]);

	return (
		<NameDialog
			title="Name your experiment folder"
			placeholder="Experiment Folder Name"
			onClose={onCloseDialog}
			onSubmit={handleSubmit}
			defaultName={folderName}
			error={error}
		/>
	);
};

export default ExperimentFolderNameDialog;
