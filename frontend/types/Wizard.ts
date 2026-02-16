export interface IGenericAlternative {
	id: string;
	alternative: string;
	description: string;
}

export interface IWizardLabels {
	id: string;
	label: string;
	genericAlternatives: IGenericAlternative[];
}

export type SectionOneValues = 'label' | 'alternative' | 'description';
