import { IContactUsTopic } from 'types/ContactUs';
import { baseAPI } from './baseAPI';

export interface IContactUsForm {
	firstName: string;
	email: string;
	subject: string;
	message: string;
	topic: string;
}

export const contactUsAPI = baseAPI.injectEndpoints({
	endpoints: (builder) => ({
		getContactUsTopics: builder.query<IContactUsTopic[], void>({
			query() {
				return {
					url: `/contact-us-topics`,
					method: 'GET',
				};
			},
			keepUnusedDataFor: 0,
		}),
		sendContactUsEmail: builder.mutation<void, IContactUsForm>({
			query(payload) {
				return {
					url: `/contact-us-topics/email`,
					method: 'POST',
					body: payload
				};
			},
		}),
	}),
});

export const { useGetContactUsTopicsQuery, useSendContactUsEmailMutation} = contactUsAPI;
