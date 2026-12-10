import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '#lib/server/auth.ts';
import { emailAuthEnabled } from '#lib/server/auth-config.ts';
import { makePlaceholderEmail } from '#lib/auth-email.ts';

export const load: PageServerLoad = async () => {
	return { emailAuthEnabled };
};

export const actions: Actions = {
	default: async ({ request }) => {
		const formData = await request.formData();
		const username = String(formData.get('username') ?? '').trim();
		const password = String(formData.get('password') ?? '');
		const email = emailAuthEnabled
			? String(formData.get('email') ?? '').trim()
			: makePlaceholderEmail(username);

		if (!username || !password || !email) {
			return fail(400, { error: 'All fields are required' });
		}

		try {
			await auth.api.signUpEmail({
				body: {
					name: username,
					email,
					username,
					password
				},
				headers: request.headers
			});
		} catch (err) {
			if (err instanceof APIError) {
				return fail(err.statusCode, { error: err.message });
			}
			throw err;
		}

		throw redirect(302, '/');
	}
};
