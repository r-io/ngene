import { XCircleIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Text from 'components/atoms/Text';
import IconImage from 'components/molecules/IconImage';
import React from 'react';

export interface IBanner {
	className?: string;
	isSelected: boolean;
	title: string;
	onClick: () => void;
}

const Banner: React.FC<IBanner> = ({
	className,
	isSelected,
	title,
	onClick,
}) => {
	const backgroundColor = isSelected ? 'bg-red-600' : 'bg-red-600';
	const textColor = 'text-white';

	return (
		<div
			className={`
      flex grow 
      justify-between items-center 
      ${backgroundColor}
      ${className}
      rounded-lg
      px-8
    `}
		>
			<Text className="uppercase" color={textColor}>
				{title}
			</Text>
			<Button
				type="tertiary"
				className="flex flex-col rounded-none "
				onClick={onClick}
				size="xxs"
			>
				<IconImage
					icon={XCircleIcon}
					className="text-white stroke-white 
          hover:bg-gray-300 active:bg-gray-200 "
					iconSize={18}
				/>
			</Button>
		</div>
	);
};

export default Banner;
