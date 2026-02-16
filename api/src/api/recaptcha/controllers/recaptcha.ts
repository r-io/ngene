/**
 * A set of functions called "actions" for `recaptcha`
 */

import axios from 'axios';

export default {
	verify: async (ctx) => {
		const { captcha } = ctx.request.body;
		const secretKey = process.env.GOOGLE_RECAPTCHA_SECRET_KEY;
		const { data } = await axios.post(
			`https://www.google.com/recaptcha/api/siteverify?secret=${secretKey}&response=${captcha}`
		);

		return ctx.send(data, 200);
	},
};
