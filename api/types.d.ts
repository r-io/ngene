export type ExperimentResult = {
	ExperimentId: number;
	NumEvaluation: number;
	NumInvalidDesigns: number;
	NumIterations: number;
	D_error: number;
	OptimisedOn: string;
	Error: number;
	PropertyResults: PropertyResult[];
};
export type PropertyResult = {
	Id: number;
	ParentId: number;
	PropertyId: string;
	Order: number;
	Name: string;
	Data: any;
	Url: string;
	IsDefaultProperty: boolean;
	IsCalculated: boolean;
};
