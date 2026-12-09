import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DATABASE_URL: { description: 'The database connection string.' },
	ORIGIN: {
		description: 'The app origin (base URL), e.g. `http://localhost:5173`.'
	},
	BETTER_AUTH_SECRET: {
		description:
			'Secret used to sign tokens. For production use 32 characters generated with high entropy. See [Better Auth installation](https://www.better-auth.com/docs/installation).'
	},
	RESEND_API_KEY: {
		description: 'API key for sending emails with Resend.'
	},
	RESEND_FROM_EMAIL: {
		description: 'Verified sender email address for Resend, e.g. `Lifelike <noreply@example.com>`.'
	},
	EMAIL_AUTH_ENABLED: {
		description:
			'Set to `true` to enable email authentication and migration, or `false` for username-only auth.'
	}
});
