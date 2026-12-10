import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '#lib/server/auth.ts';
import { emailAuthEnabled } from '#lib/server/auth-config.ts';

export const load: PageServerLoad = async () => {
	return { emailAuthEnabled };
};

export const actions: Actions = {
	default: async ({ request }) => {
		const formData = await request.formData();
		const identifier = String(formData.get('identifier') ?? '').trim();
		const password = String(formData.get('password') ?? '');

		if (!identifier || !password) {
			return fail(400, { error: 'All fields are required' });
		}

		try {
			if (emailAuthEnabled && identifier.includes('@')) {
				await auth.api.signInEmail({
					body: { email: identifier, password },
					headers: request.headers
				});
			} else {
				await auth.api.signInUsername({
					body: { username: identifier, password },
					headers: request.headers
				});
			}
		} catch (err) {
			if (err instanceof APIError) {
				return fail(err.statusCode, { error: err.message });
			}
			throw err;
		}

		throw redirect(302, '/');
	}
};
