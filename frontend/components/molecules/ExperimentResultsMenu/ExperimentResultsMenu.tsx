import Button from 'components/atoms/Button';
import Text from 'components/atoms/Text';
import React from 'react';

export interface IExperimentResultsMenu {
	className?: string;
	isSelected: boolean;
	onClick: () => void;
	title: string;
}

const ExperimentResultsMenu: React.FC<IExperimentResultsMenu> = ({
	className,
	isSelected,
	onClick,
	title,
}) => {
	const backgroundColor = isSelected ? 'bg-gray-200' : 'bg-gray-800';
	const textColor = isSelected ? 'text-gray-900' : 'text-gray-400';

	return (
		<Button
			type="tertiary"
			className="flex flex-col lg:w-48 md:w-24 sm:2-16 rounded-none"
			onClick={onClick}
			size="xxs"
		>
			<div
				className={`
					flex grow lg:w-48 sm:w-24 sm:2-16
					justify-center items-center 
					${backgroundColor}
					hover:bg-gray-300 active:bg-gray-200 
					${className}
				`}
			>
				<Text className="uppercase" color={textColor}>
					{title}
				</Text>
			</div>
		</Button>
	);
};

export default ExperimentResultsMenu;
