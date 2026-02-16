/** @type {import('next').NextConfig} */
const nextConfig = {
	webpack(config, { isServer }) {
		config.module.rules.push({
			test: /\.svg$/,
			use: ['@svgr/webpack'],
		});

		// Fixes npm packages that depend on `fs` module
		if (!isServer) {
			config.resolve.fallback.fs = false;
		}

		return config;
	},
	reactStrictMode: false,
	swcMinify: false,
	images: {
		loader: 'akamai',
		path: '/',
	},
	env: {
		SOCKET_URL: process.env.SOCKET_URL,
		STRIPE_PRICE_IDS: process.env.STRIPE_PRICE_IDS,
		GOOGLE_RECAPTCHA_SITE_KEY: process.env.GOOGLE_RECAPTCHA_SITE_KEY,
	},
};

module.exports = nextConfig;
