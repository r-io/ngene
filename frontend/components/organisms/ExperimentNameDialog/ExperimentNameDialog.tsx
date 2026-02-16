import NameDialog from 'components/molecules/NameDialog';
import React, { useEffect, useState } from 'react';
import {
	useCreateExperimentMutation,
	useDuplicateExperimentMutation,
	useRenameExperimentMutation,
} from 'redux/api/experimentAPI';
import { useAppSelector } from 'redux/hooks';

interface IExperimentNameDialog {
	folderId?: number;
	experimentId?: number;
	type: 'duplicate' | 'create' | 'rename';
	onCloseDialog: () => void;
	onSuccess: (experimentId: number) => void;
	name?: string;
}

const ExperimentNameDialog: React.FC<IExperimentNameDialog> = ({
	folderId,
	type,
	experimentId,
	onCloseDialog,
	onSuccess,
	name = '',
}) => {
	const user = useAppSelector((state) => state.user);
	const [
		duplicateExperiment,
		{
			data: duplicateData,
			isSuccess: isSuccessDuplicate,
			error: duplicateError,
		},
	] = useDuplicateExperimentMutation();
	const [
		createExperiment,
		{ data: createData, isSuccess: isSuccessCreate, error: createError },
	] = useCreateExperimentMutation();
	const [
		renameExperiment,
		{ data: renameData, isSuccess: isSuccessRename, error: renameError },
	] = useRenameExperimentMutation();
	const [error, setError] = useState('');

	const handleSubmit = (submitName: string) => {
		if (!folderId) return;
		if (type === 'duplicate' && experimentId) {
			duplicateExperiment({
				experimentId,
				folderId,
				name: submitName,
			});
		} else if (type === 'rename' && experimentId) {
			renameExperiment({
				experimentId,
				name: submitName,
				folderId,
			});
		} else {
			createExperiment({
				folderId,
				name: submitName,
			});
		}
	};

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

	useEffect(() => {
		if (duplicateError) {
			//@ts-ignore
			setError(duplicateError.data.error);
		}
	}, [duplicateError]);

	useEffect(() => {
		if (isSuccessDuplicate && duplicateData) {
			onSuccess(duplicateData.id);
			onCloseDialog();
		}
	}, [isSuccessDuplicate, duplicateData, onSuccess, onCloseDialog]);

	useEffect(() => {
		if (isSuccessCreate && createData) {
			onSuccess(createData.id);
			onCloseDialog();
		}
	}, [isSuccessCreate, createData, onSuccess, onCloseDialog]);

	useEffect(() => {
		if (isSuccessRename) {
			onSuccess(Number(experimentId));
			onCloseDialog();
		}
	}, [isSuccessRename, onSuccess, experimentId, onCloseDialog]);

	return (
		<NameDialog
			title="Name your design"
			placeholder="Design Name"
			onClose={onCloseDialog}
			onSubmit={handleSubmit}
			defaultName={name}
			error={error}
		/>
	);
};

export default ExperimentNameDialog;
