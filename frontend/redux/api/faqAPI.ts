import { IFaq } from 'types/Faq';

import { baseAPI } from './baseAPI';

export const faqAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		getFaqs: builder.query<IFaq[], void>({
			query() {
				return {
					url: `/faqs`,
					method: 'GET',
				};
			},
			keepUnusedDataFor: 0,
		}),
	}),
});

export const { useGetFaqsQuery } = faqAPI;
