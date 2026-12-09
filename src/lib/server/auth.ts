import { ORIGIN, BETTER_AUTH_SECRET } from '$app/env/private';
import { betterAuth } from 'better-auth/minimal';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { username } from 'better-auth/plugins';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import { db } from '#lib/server/db/index.ts';
import * as schema from '#lib/server/db/schema.ts';
import { emailAuthEnabled } from '#lib/server/auth-config.ts';
import { sendEmail } from '#lib/server/email.ts';

export const auth = betterAuth({
	baseURL: ORIGIN,
	secret: BETTER_AUTH_SECRET,
	database: drizzleAdapter(db, {
		provider: 'pg',
		schema
	}),
	emailAndPassword: emailAuthEnabled
		? {
				enabled: true,
				async sendResetPassword({ user, url }) {
					await sendEmail({
						to: user.email,
						subject: 'Reset your password',
						html: `<p>Click <a href="${url}">here</a> to reset your password.</p>`
					});
				}
			}
		: { enabled: true },
	...(emailAuthEnabled
		? {
				emailVerification: {
					sendOnSignUp: true,
					async sendVerificationEmail({ user, url }) {
						await sendEmail({
							to: user.email,
							subject: 'Verify your email',
							html: `<p>Click <a href="${url}">here</a> to verify your email address.</p>`
						});
					}
				}
			}
		: {}),
	user: {
		changeEmail: {
			enabled: emailAuthEnabled
		},
		additionalFields: {
			role: {
				type: 'string',
				required: false,
				defaultValue: 'user',
				input: false
			}
		}
	},
	plugins: [username(), sveltekitCookies(getRequestEvent)]
});
