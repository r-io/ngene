export interface IDemoProject {
	id: number;
	name: string;
	updatedAt: string;
	demo_folders: {
		id: number;
		demo_experiments: {
			id: number;
			name: string;
			type: string;
		}[];
	}[];
}
