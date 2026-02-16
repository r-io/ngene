import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import Input from 'components/atoms/Input';
import Text from 'components/atoms/Text';
import ButtonWithIcon from 'components/molecules/ButtonWithIcon';
import ChoiceTaskFormattingItem from 'components/molecules/ChoiceTaskFormattingItem';
import WandSvg from 'public/wand-red.svg';
import React, { useEffect, useRef, useState } from 'react';
import { IChoiceFormatData } from 'types/Experiment';
import { IChoiceTaskCell } from 'types/ExperimentResults';

export interface ChoiceTaskFormattingModalProps {
	setIsEditChoiceOpen: (value: React.SetStateAction<boolean>) => void;
	onChangeFormat: (data: IChoiceFormatData[]) => void;
	formatData: IChoiceFormatData[];
	activeCell: IChoiceTaskCell | null;
}

const ChoiceTaskFormattingModal: React.FC<ChoiceTaskFormattingModalProps> = ({
	setIsEditChoiceOpen,
	onChangeFormat,
	formatData,
	activeCell,
}) => {
	const inputRef = useRef<HTMLInputElement | null>(null);
	const [selectedFormatData, setSelectedFormatData] =
		useState<IChoiceFormatData>();

	useEffect(() => {
		if (inputRef.current) {
			inputRef.current.focus();
		}
	}, []);

	const handleRowUpdate = (description: string, index: number) => {
		if (selectedFormatData) {
			const newSelectedFormatData: IChoiceFormatData = JSON.parse(
				JSON.stringify(selectedFormatData)
			);
			newSelectedFormatData.rows[index].description = description;
			setSelectedFormatData({ ...newSelectedFormatData });
		}
	};

	const handleDescriptionChange = (value: string) => {
		if (selectedFormatData) {
			const newSelectedFormatData: IChoiceFormatData = JSON.parse(
				JSON.stringify(selectedFormatData)
			);
			newSelectedFormatData.description = value;
			setSelectedFormatData({ ...newSelectedFormatData });
		}
	};

	const handleOnClick = () => {
		let index = formatData.findIndex(
			(fd) => fd.attribute === selectedFormatData?.attribute
		);
		if (index > -1 && selectedFormatData) {
			const newFormatData = JSON.parse(JSON.stringify(formatData));
			newFormatData[index] = selectedFormatData;
			onChangeFormat(newFormatData);
		}
		setIsEditChoiceOpen(false);
	};

	useEffect(() => {
		if (activeCell && formatData) {
			const keyword = activeCell.header
				? '#alternatives'
				: activeCell.attributeLabel;

			const selectedFormatData = formatData.find(
				(format) => format.attribute === keyword
			);
			if (selectedFormatData) {
				selectedFormatData.rows = selectedFormatData.rows
					.filter((row) => !row.description.includes('Redacted'))
					.sort((a, b) => (Number(a.value) || 0) - (Number(b.value) || 0));
			}

			setSelectedFormatData(selectedFormatData);
		}
	}, [activeCell, formatData]);

	return (
		<div className="m-6">
			<div className="flex flex-row justify-between items-center bg-gray-800 p-4 rounded-lg">
				<WandSvg height={24} width={24} stroke="white" />
				<Text
					type="bold"
					className="uppercase tracking-wide"
					color="text-white"
				>
					Formatting Options
				</Text>
				<XMarkIcon
					height={24}
					width={24}
					className="text-white cursor-pointer"
					onClick={() => setIsEditChoiceOpen(false)}
				/>
			</div>
			<div className="grid gap-4 grid-col grid-cols-4 items-center my-10">
				{selectedFormatData?.attribute !== '#alternatives' && (
					<>
						<Text
							type="bold"
							color="text-black"
							className="justify-center text-sm col-start-2"
						>
							Attribute
						</Text>
						<Text
							type="bold"
							color="text-black"
							className="justify-center text-sm col-span-2"
						>
							Description
						</Text>
						<Text
							color="text-black"
							className="justify-center text-sm col-start-2"
						>
							{selectedFormatData?.attribute}
						</Text>
						<Input
							type="text"
							value={selectedFormatData?.description || ''}
							onChange={handleDescriptionChange}
							className="w-68 col-span-2"
						/>
						<Text
							type="bold"
							color="text-black"
							className="justify-center text-sm"
						>
							Level
						</Text>
					</>
				)}
				<Text type="bold" color="text-black" className="justify-center text-sm">
					{selectedFormatData?.attribute === '#alternatives'
						? 'Alternatives'
						: 'Value'}
				</Text>
				<Text
					type="bold"
					color="text-black"
					className="justify-center col-span-2 text-sm"
				>
					Description
				</Text>
				{selectedFormatData?.rows?.map((row, index) => {
					let getRef = null;
					if (row.value === activeCell?.valueOriginal) {
						getRef = (elem: HTMLInputElement) => (inputRef.current = elem);
					}
					return (
						<ChoiceTaskFormattingItem
							key={row.value}
							level={index + 1}
							value={row.value}
							description={row.description}
							handleRowUpdate={handleRowUpdate}
							index={index}
							forwardedRef={getRef}
							isHeader={selectedFormatData?.attribute === '#alternatives'}
						/>
					);
				})}
			</div>
			<ButtonWithIcon
				onClick={handleOnClick}
				icon={CheckIcon}
				title="OK"
				className="px-8"
			/>
			<Text className="text-xs justify-center my-4" color="text-black">
				*Please note, values can only be edited prior to running search.
			</Text>
		</div>
	);
};

export default ChoiceTaskFormattingModal;
