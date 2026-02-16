import Heading from 'components/atoms/Heading';
import Input from 'components/atoms/Input';
import React, { useEffect, useState } from 'react';
import Button from 'components/atoms/Button';
import WizardGenericAlternative from 'components/molecules/WizardGenericAlternative';
import {
	IGenericAlternative,
	IWizardLabels,
	SectionOneValues,
} from 'types/Wizard';

export interface WizardLabelProps {
	label: IWizardLabels;
	handleLabelUpdate: (
		property: SectionOneValues,
		value: string,
		index: number
	) => void;
	labelIndex: number;
	addGenericAlternative: (index: number) => void;
	deleteGenericAlternative: (id: string, index: number) => void;
}

const WizardLabel: React.FC<WizardLabelProps> = ({
	label,
	handleLabelUpdate,
	labelIndex,
	addGenericAlternative,
	deleteGenericAlternative,
}) => {
	const [payload, setPayload] = useState(label);

	useEffect(() => {
		setPayload(label);
	}, [label]);

	const handleOnChange = (property: SectionOneValues, value: string) => {
		handleLabelUpdate(property, value, labelIndex);
	};

	return (
		<div>
			<div className="flex">
				<div className="flex gap-3">
					<Input
						type="text"
						value={payload.label}
						className="w-72"
						label="Label"
						onChange={(value: string) => handleOnChange('label', value)}
					/>
				</div>
				<div>
					<div className="flex flex-row ml-8">
						<Heading type="h5">Alternative</Heading>
						<Heading type="h5" className="ml-16">
							Description
						</Heading>
						<Heading type="h5" className="ml-56">
							Remove
						</Heading>
					</div>

					<div>
						{payload.genericAlternatives.map(
							(genericAlternative: IGenericAlternative, index) => (
								<WizardGenericAlternative
									id={genericAlternative.id}
									key={genericAlternative.id}
									genericAlternative={genericAlternative}
									deleteGenericAlternative={deleteGenericAlternative}
									labelIndex={labelIndex}
									alternativeIndex={index}
									handleLabelUpdate={handleLabelUpdate}
								/>
							)
						)}
					</div>
				</div>
			</div>

			<Button
				type="tertiary"
				onClick={() => addGenericAlternative(labelIndex)}
				addIcon
				className="ml-[300px] my-3"
			>
				Add Generic Alternative
			</Button>

			<hr className="my-8" />
		</div>
	);
};

export default WizardLabel;
