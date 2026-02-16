/**
 * Configuration for the Production process manager
 * @see https://pm2.keymetrics.io/docs/usage/docker-pm2-nodejs/
 *
 */
module.exports = [
	{
		script: './server.js',
		name: 'ngene-api',
		env_development: {
			NODE_ENV: 'development',
		},
		env_uat: {
			NODE_ENV: 'uat',
		},
		env_production: {
			NODE_ENV: 'production',
		},
	},
];
