import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { CheckIcon } from '@heroicons/react/24/solid';
import Text from 'components/atoms/Text';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import IconImage from 'components/molecules/IconImage';
import { useRouter } from 'next/router';
import loadingCircleIcon from 'public/loading-circle-icon.svg';
import React from 'react';

interface IActiveSearchesCard {
	projectId: number;
	folderId: number;
	experimentId: number;
	status: 'completed' | 'searching';
	projectName: string;
	experimentName: string;
	timeInSeconds: number;
}

const ActiveSearchesCard: React.FC<IActiveSearchesCard> = ({
	projectId,
	folderId,
	experimentId,
	status,
	projectName,
	experimentName,
	timeInSeconds,
}) => {
	const router = useRouter();

	const formatTime = (time: number) => {
		const hours = Math.floor(time / 3600);
		const minutes = Math.floor((time % 3600) / 60);
		const seconds = time % 60;

		return hours === 0
			? minutes === 0
				? `${seconds}sec`
				: ` ${minutes}m ${seconds}sec`
			: `${hours}h ${minutes}m ${seconds}sec`;
	};

	const iconContainerClass = {
		completed: 'bg-green-100',
		searching: 'bg-red-100 animate-spin',
	};

	const iconComponent = {
		completed: CheckIcon,
		searching: loadingCircleIcon,
	};

	const iconClass = {
		completed: 'stroke-2 stroke-green',
		searching: 'stroke-red fill-red scale-125',
	};

	const textColor = {
		completed: 'text-green',
		searching: 'text-red',
	};

	const textContent = {
		completed: 'Completed',
		searching: 'Searching',
	};

	const handleClick = () => {
		router.push(
			`/project/${projectId}/folder/${folderId}/experiment/${experimentId}/script`
		);
	};

	return (
		<div className="flex p-4 bg-white rounded-md drop-shadow">
			<div className="flex flex-col items-center justify-center px-2 mr-2">
				<div
					className={`
						flex rounded-full w-12 h-12 
						items-center justify-center mb-2 
						${iconContainerClass[status]}
					`}
				>
					<IconImage
						icon={iconComponent[status]}
						iconSize={24}
						className={iconClass[status]}
					/>
				</div>
				<Text className="text-xs" color={textColor[status]} type="bold">
					{textContent[status]}
				</Text>
			</div>
			<div className="flex flex-col pl-3 ml-2 border-l">
				<Text color="text-gray-800" type="bold">
					{experimentName}
				</Text>
				<Text className="text-sm" type="bold">
					{projectName}
				</Text>
				<Text className="text-sm" type="bold">
					Time: <Text className="ml-1">{formatTime(timeInSeconds)}</Text>
				</Text>
				<div className="inline-block mt-2">
					<ButtonWithIcon
						type="tertiary"
						icon={ArrowRightIcon}
						title="Open Project"
						onClick={handleClick}
					/>
				</div>
			</div>
		</div>
	);
};

export default ActiveSearchesCard;
