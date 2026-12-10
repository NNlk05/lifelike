import { ORIGIN, BETTER_AUTH_SECRET } from '$app/env/private';
import { betterAuth } from 'better-auth/minimal';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { username } from 'better-auth/plugins';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import { sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import * as schema from '#lib/server/db/schema.ts';
import { emailAuthEnabled } from '#lib/server/auth-config.ts';
import { sendEmail } from '#lib/server/email.ts';

if (!ORIGIN) throw new Error('ORIGIN is not set');
if (!BETTER_AUTH_SECRET) throw new Error('BETTER_AUTH_SECRET is not set');

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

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
					const safeUrl = escapeHtml(url);
					await sendEmail({
						to: user.email,
						subject: 'Reset your password',
						html: `<p>Click <a href="${safeUrl}">here</a> to reset your password.</p>`,
						text: `Reset your password by visiting: ${url}`
					});
				}
			}
		: { enabled: true },
	...(emailAuthEnabled
		? {
				emailVerification: {
					sendOnSignUp: true,
					async sendVerificationEmail({ user, url }) {
						const safeUrl = escapeHtml(url);
						await sendEmail({
							to: user.email,
							subject: 'Verify your email',
							html: `<p>Click <a href="${safeUrl}">here</a> to verify your email address.</p>`,
							text: `Verify your email address by visiting: ${url}`
						});
					}
				}
			}
		: {}),
	user: {
		changeEmail: {
			enabled: emailAuthEnabled,
			...(emailAuthEnabled ? { updateEmailWithoutVerification: true } : {})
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
	databaseHooks: {
		user: {
			create: {
				before: async (userData) => {
					const existing = await db.transaction(async (tx) => {
						await tx.execute(sql`SELECT pg_advisory_xact_lock(7421901)`);
						const [firstUser] = await tx.select({ id: schema.user.id }).from(schema.user).limit(1);
						return firstUser;
					});
					return {
						data: {
							...userData,
							role: existing ? userData.role : 'admin'
						}
					};
				}
			}
		}
	},
	plugins: [username(), sveltekitCookies(getRequestEvent)]
});
