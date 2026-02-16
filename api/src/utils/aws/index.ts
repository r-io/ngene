import { Strapi } from '@strapi/strapi';
import axios from 'axios';

const getTaskArn = async (strapi: Strapi): Promise<string> => {
	if (process.env.NODE_ENV === 'development') {
		return 'testARN';
	}
	try {
		const response = await axios.get(
			`${process.env.ECS_CONTAINER_METADATA_URI_V4}/task`
		);
		return response.data.TaskARN;
	} catch (err: unknown) {
		strapi.log.error(err);
		throw err;
	}
};

export default getTaskArn;
