import Input from 'components/atoms/Input';
import Text from 'components/atoms/Text';
import IconSelectorSvg from 'public/icon-selector.svg';
import React from 'react';

export interface ChoiceTaskFormattingItemProps {
	level: number;
	value: string;
	description: string;
	handleRowUpdate: (description: string, index: number) => void;
	index: number;
	forwardedRef: ((elem: HTMLInputElement) => HTMLInputElement) | null;
	isHeader?: boolean;
}

const ChoiceTaskFormattingItem: React.FC<ChoiceTaskFormattingItemProps> = ({
	level,
	value,
	description,
	index,
	handleRowUpdate,
	forwardedRef,
	isHeader,
}) => {
	const handleOnChange = (description: string) => {
		handleRowUpdate(description, index);
	};

	return (
		<>
			<Text color="text-black" className="justify-center text-sm">
				{isHeader ? '' : level}
			</Text>
			<Text color="text-black" className="justify-center text-sm">
				{value}
			</Text>
			<Input
				type="text"
				value={description}
				onChange={handleOnChange}
				className="w-68 col-span-2"
				forwardedRef={forwardedRef}
				Icon={forwardedRef && IconSelectorSvg}
			/>
		</>
	);
};

export default ChoiceTaskFormattingItem;
