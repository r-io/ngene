import { IExperiment } from './Experiment';

export interface IProject {
	id: number;
	name: string;
	createdAt: string;
	updatedAt: string;
	folders: IExperimentFolder[];
}

interface IExperimentFolder {
	id: number;
	name: string;
	project: IProject;
	experiments: IExperiment[];
}

export interface IProjectError {
	error: {
		message: string;
	};
}

export interface IProjectPayload {
	id?: number;
	name: string;
	users: number[];
}

export interface IOpenFileProjectPayload {
	name: string;
	file: string;
	extension: string;
	projectId: number;
	folderId?: number;
}

export interface IOpenFileProjectResponse {
	action: 'experiment' | 'result';
	experiment: IExperiment;
	folder: IExperimentFolder;
}

export type IProjectExperimentStatusResponse = {
	id: number;
	status: string;
}[];
