import Button from 'components/atoms/Button';
import Text from 'components/atoms/Text';
import Image, { StaticImageData } from 'next/image';
import React from 'react';

export interface IDashboardMainButton {
	className?: string;
	image: StaticImageData;
	title: string;
	onClick: () => void;
}

const DashboardMainButton: React.FC<IDashboardMainButton> = ({
	className = '',
	image,
	title,
	onClick,
}) => {
	return (
		<Button
			onClick={onClick}
			className={`mx-2  drop-shadow ${className}`}
			type="tertiary"
			size={'xxs'}
		>
			<div className="flex flex-col bg-white rounded w-36 lg:w-52">
				<div className="mt-3 lg:mt-6 mb-1 lg:mb-3">
					<Image
						className="scale-75 lg:scale-100"
						src={image}
						alt=""
						width={95}
						height={95}
					/>
				</div>
				<div className="flex justify-center py-2 lg:py-3 rounded-b bg-gray-1000">
					<Text color="flex text-white text-xs lg:text-base">{title}</Text>
				</div>
			</div>
		</Button>
	);
};

export default DashboardMainButton;
