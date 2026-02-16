/**
 * @see https://strapi.io/documentation/developer-docs/latest/guides/process-manager.html#starting-with-server-js-file
 */
const strapi = require('@strapi/strapi');

const run = async () => {
	console.info('Starting Application...');
	await strapi({ distDir: './dist' }).start();
};

run();
