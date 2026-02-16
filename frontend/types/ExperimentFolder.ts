import { IExperiment } from './Experiment';
import { IProject } from './Project';

export interface IExperimentFolder {
	id: number;
	name: string;
	project: IProject;
	experiments: IExperiment[];
}

export interface ICreateExperimentFolderPayload {
	projectId: number;
	name: string;
}
