import Button from 'components/atoms/Button';
import React, { useState } from 'react';
import WizardLabel from 'components/molecules/WizardLabel';
import { IWizardLabels, SectionOneValues } from 'types/Wizard';

export interface WizardStep1Props {
	className?: string;
}

const WizardStep1: React.FC<WizardStep1Props> = ({ className = '' }) => {
	const [labels, setLabels] = useState<IWizardLabels[]>([
		{
			id: self.crypto.randomUUID(),
			label: '',
			genericAlternatives: [
				{
					id: self.crypto.randomUUID(),
					alternative: '',
					description: '',
				},
			],
		},
	]);

	const addLabel = () => {
		const labeluuid = self.crypto.randomUUID();
		const alternativeuuid = self.crypto.randomUUID();

		setLabels((mappedLabels: IWizardLabels[]) => {
			return [
				...mappedLabels,
				{
					id: labeluuid,
					label: '',
					genericAlternatives: [
						{
							id: alternativeuuid,
							alternative: '',
							description: '',
						},
					],
				},
			];
		});
	};

	const handleLabelUpdate = (
		property: SectionOneValues,
		value: string,
		labelIndex: number,
		alternativeIndex?: number
	) => {
		if (property === 'label') {
			labels[labelIndex] = {
				...labels[labelIndex],
				[property]: value,
			};
		} else if (
			(property === 'alternative' || property === 'description') &&
			alternativeIndex !== undefined
		) {
			labels[labelIndex].genericAlternatives[alternativeIndex] = {
				...labels[labelIndex].genericAlternatives[alternativeIndex],
				[property]: value,
			};
		}
		setLabels(labels);
	};

	const addGenericAlternative = (labelIndex: number) => {
		const updatedLabels = labels.map((label, index) => {
			if (labelIndex === index) {
				return {
					...labels[index],
					genericAlternatives: [
						...labels[index].genericAlternatives,
						{
							id: self.crypto.randomUUID(),
							alternative: '',
							description: '',
						},
					],
				};
			} else {
				return label;
			}
		});
		setLabels(updatedLabels);
	};

	const deleteGenericAlternative = (id: string, labelIndex: number) => {
		const filteredLabels = labels.map((label, index) => {
			if (labelIndex === index) {
				return {
					...labels[index],
					genericAlternatives: labels[index].genericAlternatives.filter(
						(alternative) => alternative.id !== id
					),
				};
			} else {
				return label;
			}
		});

		setLabels(filteredLabels);
	};

	return (
		<div className={`${className}`}>
			{labels.map((alternative, index) => (
				<WizardLabel
					key={alternative.id}
					label={alternative}
					handleLabelUpdate={handleLabelUpdate}
					labelIndex={index}
					addGenericAlternative={addGenericAlternative}
					deleteGenericAlternative={deleteGenericAlternative}
				/>
			))}

			<Button type="tertiary" onClick={addLabel} addIcon className="my-4">
				Add Label
			</Button>
		</div>
	);
};

export default WizardStep1;
