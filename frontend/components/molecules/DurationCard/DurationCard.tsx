import { CheckIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import React from 'react';

export interface IDurationCardProps {
	duration: string;
	description: string;
	buttonText: string;
	onButtonClick?: () => void;
	isSelected?: boolean;
	discount?: string;
	isDisabled?: boolean;
}

const DurationCard: React.FC<IDurationCardProps> = ({
	isSelected = false,
	isDisabled = false,
	duration,
	description,
	buttonText,
	onButtonClick,
	discount,
}) => {
	const setButtonClassname = () => {
		if (isSelected)
			return 'flex justify-center items-center p-4 rounded-full bg-blue text-white border border-blue';
	};
	return (
		<div
			className={`bg-white shadow-lg rounded py-6 px-4 mb-8 flex flex-col min-h-[240px] ${
				isSelected && 'border border-blue'
			}`}
		>
			{discount && (
				<span className="p-1 mb-1 text-xs text-center text-white rounded rounded-lg bg-secondary-400">
					{discount}
				</span>
			)}
			<h1 className="text-lg font-bold text-center">{duration}</h1>
			<hr
				className={`min-w-full my-4 border-t-2 ${
					isSelected ? 'border-blue' : 'border-primary'
				}`}
			/>
			<p className="mb-4 text-sm text-center">{description}</p>

			<Button
				type={isSelected ? 'custom' : 'primary'}
				className={`mt-auto uppercase ${setButtonClassname()}`}
				onClick={onButtonClick}
				isDisabled={isDisabled}
			>
				{isSelected ? 'SELECTEd' : buttonText}{' '}
				{isSelected && <CheckIcon className="ml-2" height={16} />}
			</Button>
		</div>
	);
};
export default DurationCard;
