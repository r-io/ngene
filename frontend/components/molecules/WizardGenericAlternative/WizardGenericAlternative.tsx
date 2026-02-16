import React, { useEffect, useState } from 'react';
import { XCircleIcon } from '@heroicons/react/24/outline';
import Input from 'components/atoms/Input';
import { IGenericAlternative, SectionOneValues } from 'types/Wizard';

export interface WizardGenericAlternativeProps {
	deleteGenericAlternative(id: string, labelIndex: number): void;
	id: string;
	genericAlternative: IGenericAlternative;
	labelIndex: number;
	alternativeIndex: number;
	handleLabelUpdate: (
		property: SectionOneValues,
		value: string,
		labelIndex: number,
		alternativeIndex: number
	) => void;
}

const WizardGenericAlternative: React.FC<WizardGenericAlternativeProps> = ({
	deleteGenericAlternative,
	id,
	genericAlternative,
	labelIndex,
	alternativeIndex,
	handleLabelUpdate,
}) => {
	const [payload, setPayload] =
		useState<IGenericAlternative>(genericAlternative);

	useEffect(() => {
		setPayload(genericAlternative);
	}, [genericAlternative]);

	const handleOnChange = (property: SectionOneValues, value: string) => {
		handleLabelUpdate(property, value, labelIndex, alternativeIndex);
	};

	return (
		<div className="flex flex-row gap-3 mb-2 ml-8">
			<div>
				<Input
					type="text"
					value={payload.alternative}
					className="w-32"
					onChange={(value: string) => handleOnChange('alternative', value)}
				/>
			</div>
			<div>
				<Input
					type="text"
					value={payload.description}
					className="w-72"
					onChange={(value: string) => handleOnChange('description', value)}
				/>
			</div>
			<div>
				<XCircleIcon
					className="h-6 w-6 text-gray-300 cursor-pointer ml-3 mt-3"
					onClick={() => {
						deleteGenericAlternative(id, labelIndex);
					}}
				/>
			</div>
		</div>
	);
};

export default WizardGenericAlternative;
