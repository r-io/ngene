export interface ILog {
	id: number;
	data: string;
	type: 'warning' | 'error' | 'lifecycle';
	createdAt: string;
}

export interface ILogPayload {
	id?: number;
	data: string;
	type: 'warning' | 'error' | 'lifecycle';
	createdAt?: string;
}
