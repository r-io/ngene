import Spinner from 'components/molecules/Spinner';
import Layout from 'components/organisms/Layout';
import StartOptions from 'components/organisms/StartOptions';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useCreateDefaultExperimentMutation } from 'redux/api/experimentAPI';
import { useGetProjectQuery } from 'redux/api/projectAPI';
import { toggleOpenFolderId } from 'redux/slices/folderSlice';

const Options = () => {
	const router = useRouter();
	const dispatch = useDispatch();
	const projectId = Number(router.query.projectId);
	const {
		data: project,
		isSuccess: isGetProjectSuccess,
		refetch: projectRefetch,
	} = useGetProjectQuery(projectId);
	const [createDefaultExperiment, { data, isLoading, isSuccess }] =
		useCreateDefaultExperimentMutation();
	const [redirectFolderId, setRedirectFolderId] = useState<number>();
	const [redirectExperimentId, setRedirectExperimentId] = useState<number>();

	useEffect(() => {
		if (project && isGetProjectSuccess) {
			if (redirectExperimentId) {
				router.push({
					pathname: `/project/${projectId}/folder/${redirectFolderId}/experiment/${redirectExperimentId}/script`,
				});
			}
		}
		// eslint-disable-next-line
	}, [project, isGetProjectSuccess]);

	useEffect(() => {
		if (isSuccess && data) {
			dispatch(
				toggleOpenFolderId({ folderId: data.folderId, forceOpen: true })
			);
			setRedirectFolderId(data.folderId);
			setRedirectExperimentId(data.experimentId);
			projectRefetch();
		}
	}, [data, dispatch, isSuccess, projectRefetch]);

	const handleClickClose = () => {
		router.back();
	};

	// const handleClickScriptSetupWizard = () => {
	// 	router.push(`/project/${projectId}/wizard`);
	// };

	const handleClickBlankScript = () => {
		createDefaultExperiment({ projectId });
	};

	const handleClickImportDesignMatrix = () => {
		router.push(`/project/${projectId}/import-design`);
	};

	return (
		<Layout>
			<div className="flex flex-col w-full h-full grow">
				{isLoading && <Spinner />}
				<StartOptions
					onClose={handleClickClose}
					// onScriptSetupWizard={handleClickScriptSetupWizard}
					onBlankScript={handleClickBlankScript}
					onImportDesignMatrix={handleClickImportDesignMatrix}
				/>
			</div>
		</Layout>
	);
};

export default Options;
