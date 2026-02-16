export default {
	routes: [
		{
			method: 'POST',
			path: '/recaptcha/verify',
			handler: 'recaptcha.verify',
		},
	],
};
