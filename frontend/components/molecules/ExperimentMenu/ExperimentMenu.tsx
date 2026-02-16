import Button from 'components/atoms/Button';
import Text from 'components/atoms/Text';
import IconImage from 'components/molecules/IconImage';
import React from 'react';
import { IconOrImage } from 'types/IconImage';

export interface IExperimentMenu {
	className?: string;
	iconClass?: string;
	icon: IconOrImage;
	isSelected: boolean;
	onClick: () => void;
	title: string;
}

const ExperimentMenu: React.FC<IExperimentMenu> = ({
	className,
	iconClass,
	icon,
	isSelected,
	onClick,
	title,
}) => {
	const backgroundColor = isSelected ? 'bg-[#F9FAFB]' : 'bg-gray-800';
	const textColor = isSelected ? 'text-gray-900' : 'text-gray-400';
	const strokeColor = isSelected ? 'stroke-gray-900' : 'stroke-gray-400';

	return (
		<Button
			type="tertiary"
			className="flex flex-col lg:w-48 md:w-24 sm:2-16 rounded-none mx-px"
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
				<IconImage
					icon={icon}
					className={`${textColor} ${strokeColor} stroke-[1.2] ${iconClass}`}
					iconSize={20}
				/>
				<Text className="ml-1 uppercase" color={textColor}>
					{title}
				</Text>
			</div>
		</Button>
	);
};

export default ExperimentMenu;
