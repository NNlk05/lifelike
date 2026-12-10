import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '#lib/server/auth.ts';
import { emailAuthEnabled } from '#lib/server/auth-config.ts';

export const load: PageServerLoad = async ({ url }) => {
	if (!emailAuthEnabled) {
		throw redirect(302, '/auth/login');
	}

	const token = url.searchParams.get('token');
	return { token };
};

export const actions: Actions = {
	default: async ({ request, url }) => {
		if (!emailAuthEnabled) {
			throw redirect(302, '/auth/login');
		}

		const formData = await request.formData();
		const newPassword = String(formData.get('newPassword') ?? '');
		const token = String(formData.get('token') ?? url.searchParams.get('token') ?? '').trim();

		if (!token) {
			return fail(400, { error: 'Reset token is missing' });
		}

		if (newPassword.length < 8) {
			return fail(400, { error: 'Password must be at least 8 characters' });
		}

		try {
			await auth.api.resetPassword({
				body: { newPassword, token },
				headers: request.headers
			});
		} catch (err) {
			if (err instanceof APIError) {
				return fail(err.statusCode, { error: err.message });
			}
			throw err;
		}

		throw redirect(302, '/auth/login');
	}
};
