export interface IExperimentResult {
	status: 'loading' | 'success' | 'success_new' | 'warning' | 'error';
	favourite: boolean;
	name: string;
	script: string;
	parent?: {
		id: number;
	};
	results: IExperimentResult[];
	invalidDesigns: number;
	id: number;
	evaluation: number;
	efficiency: number;
	data: IExperimentResultData;
	createdAt: string;
}

export interface IExperimentResultData {
	Error: string;
	OptimisedOn: string;
	PropertyResults: IExperimentResultProperty[];
}

export interface IExperimentResultProperty {
	Id: number;
	ParentId: number;
	PropertyId: string;
	Name: string;
	Order: number;
	IsDefaultProperty: boolean;
	Data: Record<string, string | null>[] | null;
}

export interface IExperimentResultSettings {
	[id: number]: {
		items: number[];
	};
}

export interface IChoiceTaskCell {
	id: string;
	attributeLabel: string;
	description: string;
	value: string;
	valueOriginal: string;
	emptyCell?: boolean;
	header?: boolean;
}

export interface IChoiceTaskData {
	id: number;
	name: string;
	tasks: IChoiceTaskCell[];
}
