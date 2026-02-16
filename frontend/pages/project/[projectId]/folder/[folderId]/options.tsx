import Modal from 'components/molecules/Modal';
import ExperimentNameDialog from 'components/organisms/ExperimentNameDialog';
import ExperimentSidebar from 'components/organisms/ExperimentSidebar';
import Layout from 'components/organisms/Layout';
import StartOptions from 'components/organisms/StartOptions';
import { useRouter } from 'next/router';
import { useState } from 'react';

const Script = () => {
	const router = useRouter();
	const projectId = Number(router.query.projectId);
	const folderId = Number(router.query.folderId);
	const experimentId = Number(router.query.experimentId);

	const [showExperimentNameDialog, setShowExperimentNameDialog] =
		useState(false);
	const handleClickBlankScript = () => {
		setShowExperimentNameDialog(true);
	};
	const handleCloseExperimentNameDialog = () => {
		setShowExperimentNameDialog(false);
	};

	const handleClickClose = () => {
		router.back();
	};

	// const handleClickScriptSetupWizard = () => {
	// 	router.push('/coming-soon');
	// };

	const handleClickImportDesignMatrix = () => {
		router.push(`/project/${projectId}/import-design?folder=${folderId}`);
	};

	const handleSuccessCreateExperimentDesign = (experimentId: number) => {
		router.push(
			`/project/${projectId}/folder/${folderId}/experiment/${experimentId}/script`
		);
	};

	return (
		<Layout>
			<div className="flex flex-col w-full h-full grow">
				<div className="flex justify-center bg-gray-100 grow">
					<ExperimentSidebar
						activeFolderId={folderId}
						activeExperimentId={experimentId}
					/>
					<div className="flex flex-col bg-[#f9fafb] grow">
						<StartOptions
							onClose={handleClickClose}
							// onScriptSetupWizard={handleClickScriptSetupWizard}
							onBlankScript={handleClickBlankScript}
							onImportDesignMatrix={handleClickImportDesignMatrix}
						/>
					</div>
				</div>
				<Modal
					open={showExperimentNameDialog}
					setOpen={setShowExperimentNameDialog}
					backdrop
				>
					<ExperimentNameDialog
						folderId={folderId}
						type="create"
						onCloseDialog={handleCloseExperimentNameDialog}
						onSuccess={handleSuccessCreateExperimentDesign}
					/>
				</Modal>
			</div>
		</Layout>
	);
};

export default Script;
