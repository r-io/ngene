import { IExperimentResult } from './ExperimentResults';

export type IExperimentStatus =
	| 'loading'
	| 'success'
	| 'success_new'
	| 'warning'
	| 'error'
	| 'default'
	| 'stopping'
	| 'stopped'
	| 'preparing'
	| 'queued';

export interface IExperiment {
	id: number;
	status: IExperimentStatus;
	type: 'script' | 'result';
	favourite: boolean;
	name: string;
	script: string;
	parent?: {
		id: number;
	};
	results: IExperimentResult[];
	evaluation?: number;
	invalidDesigns?: number;
}

export interface ICreateExperimentPayload {
	name: string;
	folderId: number;
}

export interface IExperimentActiveSearch {
	id: number;
	name: string;
	folder: {
		id: number;
		project: {
			id: number;
			name: string;
		};
	};
	scriptStartTime: string;
	scriptEndTime: string | null;
}

export interface IExperimentPayload {
	id?: number;
	status?: string;
	project?: number;
}

export interface IExperimentRunnerPayload {
	id?: number;
	status?: string;
	project?: number;
	userId: number;
}

export interface ICreateDefaultExperimentPayload {
	projectId: number;
}

export interface ICreateDefaultExperiment {
	experimentId: number;
	folderId: number;
}

export interface IChoiceSortRow {
	attribute: string;
	order: number;
}

export interface IChoiceSortData {
	alternative: string;
	order: number;
	column: number;
	rows: IChoiceSortRow[];
}

export interface IChoiceFormatRow {
	value: string;
	description: string;
}

export interface IChoiceFormatData {
	attribute: string;
	description: string;
	rows: IChoiceFormatRow[];
}
