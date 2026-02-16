import Text from 'components/atoms/Text';
import ExperimentLog from 'components/organisms/ExperimentLog';
import ExperimentScript from 'components/organisms/ExperimentScript';
import ExperimentSidebar from 'components/organisms/ExperimentSidebar';
import Layout from 'components/organisms/Layout';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from 'redux/hooks';
import { setExperiment } from 'redux/slices/experimentSlice';

const Script = () => {
	const router = useRouter();
	const dispatch = useAppDispatch();
	const projectId = Number(router.query.projectId);
	const folderId = Number(router.query.folderId);
	const experimentId = Number(router.query.experimentId);
	const experiments = useAppSelector((state) => state.project.experiments);
	const [isResult, setIsResult] = useState(false);

	useEffect(() => {
		const current = experiments.find((x) => x.id === experimentId);
		if (current) {
			dispatch(setExperiment(current));
			setIsResult(current.type === 'result');
		}
	}, [dispatch, experimentId, experiments]);

	return (
		<Layout menu={{ name: 'script', projectId, folderId, experimentId }}>
			<div className="flex justify-center bg-gray-100 grow">
				<ExperimentSidebar
					activeFolderId={folderId}
					activeExperimentId={experimentId}
				/>
				{isResult ? (
					<div className="flex flex-col bg-[#f9fafb] grow">
						<Text type="bold" className="flex m-5">
							Script is not available, see Results
						</Text>
					</div>
				) : (
					<div className="flex flex-col bg-[#f9fafb] grow">
						<ExperimentScript
							experiments={experiments}
							experimentId={experimentId}
						/>
						<ExperimentLog experimentId={experimentId} />
					</div>
				)}
			</div>
		</Layout>
	);
};

export default Script;
