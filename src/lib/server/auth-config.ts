import { EMAIL_AUTH_ENABLED } from '$app/env/private';

if (EMAIL_AUTH_ENABLED !== 'true' && EMAIL_AUTH_ENABLED !== 'false') {
	throw new Error('EMAIL_AUTH_ENABLED must be explicitly set to "true" or "false"');
}

export const emailAuthEnabled = EMAIL_AUTH_ENABLED === 'true';
