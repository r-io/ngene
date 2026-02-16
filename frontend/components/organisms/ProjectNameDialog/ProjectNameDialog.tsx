import NameDialog from 'components/molecules/NameDialog';
import React, { useEffect, useState } from 'react';
import { useRenameProjectMutation } from 'redux/api/projectAPI';

interface IProjectNameDialog {
	projectId: number;
	projectName?: string;
	onCloseDialog: () => void;
	onRefetch: () => void;
}

const ProjectNameDialog: React.FC<IProjectNameDialog> = ({
	projectId,
	projectName = '',
	onCloseDialog,
	onRefetch,
}) => {
	const [renameProject, { isSuccess: renameIsSuccess, error: renameError }] =
		useRenameProjectMutation();
	const [error, setError] = useState('');

	const handleSubmit = (name: string) => {
		renameProject({
			projectId,
			name,
		});
	};

	useEffect(() => {
		if (renameIsSuccess) {
			onRefetch();
			onCloseDialog();
		}
	}, [onRefetch, onCloseDialog, renameIsSuccess]);

	useEffect(() => {
		if (renameError) {
			//@ts-ignore
			setError(renameError.data.error);
		}
	}, [renameError]);

	return (
		<NameDialog
			title="Name your project"
			placeholder="Project Name"
			onClose={onCloseDialog}
			onSubmit={handleSubmit}
			defaultName={projectName}
			error={error}
		/>
	);
};

export default ProjectNameDialog;
