export default [
	'strapi::errors',
	{
		name: 'strapi::security',
		config: {
			contentSecurityPolicy: {
				useDefaults: true,
				directives: {
					'connect-src': ["'self'", 'https:'],
					'img-src': [
						"'self'",
						'data:',
						'blob:',
						'dl.airtable.com',
						`${process.env.AWS_BUCKET_URL}`,
					],
					'media-src': [
						"'self'",
						'data:',
						'blob:',
						'dl.airtable.com',
						`${process.env.AWS_BUCKET_URL}`,
					],
					upgradeInsecureRequests: null,
				},
			},
		},
	},
	'strapi::cors',
	'strapi::poweredBy',
	'strapi::logger',
	'strapi::query',

	{
		name: 'strapi::body',
		config: {
			formLimit: '20mb', // modify form body
			jsonLimit: '20mb', // modify JSON body
			textLimit: '20mb', // modify text body
			formidable: {
				maxFileSize: 200 * 1024 * 1024, // multipart data, modify here limit of uploaded file size
			},
		},
	},
	{
		name: 'strapi::compression',
		config: {
			br: true,
			gzip: true,
		},
	},
	'strapi::session',
	'strapi::favicon',
	'strapi::public',
];
