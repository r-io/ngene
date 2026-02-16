import ExperimentResults from 'components/organisms/ExperimentResults';
import ExperimentSidebar from 'components/organisms/ExperimentSidebar';
import Layout from 'components/organisms/Layout';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

const Search = () => {
	const router = useRouter();
	const experimentResultId = Number(router.query.id);
	const projectId = Number(router.query.projectId);
	const folderId = Number(router.query.folderId);
	const experimentId = Number(router.query.experimentId);

	const [isActive, setActive] = useState(true);
	const [forceReload, setForceReload] = useState(false);

	const handleReload = () => {
		setActive(false);
		setForceReload(true);
	};

	useEffect(() => {
		if (experimentId && !experimentResultId) {
			setActive(false);
		}
		// eslint-disable-next-line
	}, [experimentId]);

	useEffect(() => {
		if (!isActive) {
			router.push(
				`/project/${projectId}/folder/${folderId}/experiment/${experimentId}/result`
			);
			setActive(true);
		}
		// eslint-disable-next-line
	}, [isActive]);

	return (
		<Layout menu={{ name: 'results', projectId, folderId, experimentId }}>
			<div className="flex justify-center bg-gray-100 grow">
				<ExperimentSidebar
					activeFolderId={folderId}
					activeExperimentId={experimentId}
				/>
				<div className="flex flex-col grow">
					{isActive && (
						<ExperimentResults
							experimentId={experimentId}
							experimentResultId={forceReload ? undefined : experimentResultId}
							onReload={handleReload}
						/>
					)}
				</div>
			</div>
		</Layout>
	);
};

export default Search;
