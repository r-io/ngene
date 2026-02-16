export default ({ env }) => ({
  connection: {
    client: 'mysql',
    connection: {
			host: env('DATABASE_HOST', 'database'),
			port: env.int('DATABASE_PORT', 3306),
			database: env('DATABASE_NAME', 'mysql'),
			user: env('DATABASE_USERNAME', 'mysql'),
			password: env('DATABASE_PASSWORD', 'mysql'),
			ssl: env.bool('DATABASE_SSL', true),
		},
    useNullAsDefault: true,
  },
});