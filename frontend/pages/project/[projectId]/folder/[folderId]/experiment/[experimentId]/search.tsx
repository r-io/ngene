import ExperimentLog from 'components/organisms/ExperimentLog';
import ExperimentSearch from 'components/organisms/ExperimentSearch';
import ExperimentSidebar from 'components/organisms/ExperimentSidebar';
import Layout from 'components/organisms/Layout';
import { useRouter } from 'next/router';

const Search = () => {
	const router = useRouter();
	const projectId = Number(router.query.projectId);
	const folderId = Number(router.query.folderId);
	const experimentId = Number(router.query.experimentId);

	const navigateToResult = (experimentResultId: number) => {
		router.push(
			`/project/${projectId}/folder/${folderId}/experiment/${experimentId}/result?id=${experimentResultId}`
		);
	};

	return (
		<Layout menu={{ name: 'search', projectId, folderId, experimentId }}>
			<div className="flex justify-center bg-gray-100 grow">
				<ExperimentSidebar
					activeFolderId={folderId}
					activeExperimentId={experimentId}
				/>
				<div className="flex flex-col grow">
					<ExperimentSearch
						experimentId={experimentId}
						onClickResult={navigateToResult}
					/>
					<ExperimentLog experimentId={experimentId} />
				</div>
			</div>
		</Layout>
	);
};

export default Search;
