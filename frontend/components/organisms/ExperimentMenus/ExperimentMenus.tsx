import ExperimentMenu from 'components/molecules/ExperimentMenu';
import { useRouter } from 'next/router';
import loadingCircleIcon from 'public/loading-circle-icon.svg';
import resultsIcon from 'public/results-icon.svg';
import scriptIcon from 'public/script-icon.svg';
import searchIcon from 'public/search-icon.svg';
import React from 'react';
import { useAppSelector } from 'redux/hooks';

export interface IExperimentMenus {
	menu: 'script' | 'search' | 'results';
	projectId: number;
	folderId: number;
	experimentId: number;
}

const ExperimentMenus: React.FC<IExperimentMenus> = ({
	menu,
	projectId,
	folderId,
	experimentId,
}) => {
	const router = useRouter();
	const experiments = useAppSelector((state) => state.project.experiments);
	const isSearchLoading =
		experiments.findIndex(
			(experiment) =>
				experiment.id === experimentId && experiment.status === 'loading'
		) > -1;

	const handleClickScript = () => {
		router.push(
			`/project/${projectId}/folder/${folderId}/experiment/${experimentId}/script`
		);
	};

	const handleClickSearch = () => {
		router.push(
			`/project/${projectId}/folder/${folderId}/experiment/${experimentId}/search`
		);
	};

	const handleClickResults = () => {
		router.push(
			`/project/${projectId}/folder/${folderId}/experiment/${experimentId}/result`
		);
	};

	return (
		<div className="flex mt-5">
			<ExperimentMenu
				className="rounded-tl-lg"
				title="script"
				isSelected={menu === 'script'}
				icon={scriptIcon}
				onClick={handleClickScript}
			/>
			<ExperimentMenu
				title="search"
				isSelected={menu === 'search'}
				iconClass={isSearchLoading ? 'animate-spin fill-current' : ''}
				icon={isSearchLoading ? loadingCircleIcon : searchIcon}
				onClick={handleClickSearch}
			/>
			<ExperimentMenu
				className="rounded-tr-lg"
				title="results"
				isSelected={menu === 'results'}
				icon={resultsIcon}
				onClick={handleClickResults}
			/>
		</div>
	);
};

export default ExperimentMenus;
