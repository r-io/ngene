import Text from 'components/atoms/Text';
import ActiveSearchesCard from 'components/molecules/ActiveSearchesCard';
import React, { useEffect, useState } from 'react';
import { useGetActiveSearchesQuery } from 'redux/api/experimentAPI';
import { IExperimentActiveSearch } from 'types/Experiment';

const DashboardActiveSearches: React.FC = () => {
	const { data, isSuccess } = useGetActiveSearchesQuery();
	const [activeSearches, setActiveSearches] = useState<
		IExperimentActiveSearch[]
	>([]);

	const getTimeElapsed = (start: string, end: string | null) => {
		const startDateTime = new Date(start);
		const endDateTime = end ? new Date(end) : new Date();
		return Math.round(
			endDateTime.getTime() / 1000 - startDateTime.getTime() / 1000
		);
	};

	useEffect(() => {
		if (isSuccess) {
			setActiveSearches(data);
		}
	}, [data, isSuccess]);

	return (
		<div className="flex w-full h-full ml-5 xl:ml-20 min-w-max">
			<div className="flex flex-col grow bg-[#F4F5F7] m-5 mr-0 border border-gray-300 rounded">
				<div className="flex px-4 pt-4">
					<Text
						className="flex pb-2 pl-4 font-thin border-b border-gray-300 grow"
						color="text-gray-900"
					>
						RECENT DESIGNS
					</Text>
				</div>
				<div className="flex flex-col h-0 px-4 py-4 space-y-2 overflow-y-scroll grow">
					{activeSearches.map((activeSearch) => (
						<ActiveSearchesCard
							key={activeSearch.id}
							projectId={activeSearch.folder.project.id}
							folderId={activeSearch.folder.id}
							experimentId={activeSearch.id}
							status={activeSearch.scriptEndTime ? 'completed' : 'searching'}
							projectName={activeSearch.folder.project.name}
							experimentName={activeSearch.name}
							timeInSeconds={getTimeElapsed(
								activeSearch.scriptStartTime,
								activeSearch.scriptEndTime
							)}
						/>
					))}
				</div>
			</div>
		</div>
	);
};

export default DashboardActiveSearches;
