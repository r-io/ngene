import { baseAPI } from './baseAPI';

export interface ITutorialVideo {
	id: number;
	title: string;
	url: string;
	description: string;
}

export const projectAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		getVideos: builder.query<ITutorialVideo[], void>({
			query() {
				return {
					url: `/tutorial-videos`,
					method: 'GET',
				};
			},
			keepUnusedDataFor: 0,
		}),
	}),
});

export const { useGetVideosQuery } = projectAPI;
