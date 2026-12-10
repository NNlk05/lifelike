import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '#lib/server/auth.ts';
import { emailAuthEnabled } from '#lib/server/auth-config.ts';

export const load: PageServerLoad = async () => {
	if (!emailAuthEnabled) {
		throw redirect(302, '/auth/login');
	}
	return {};
};

export const actions: Actions = {
	default: async ({ request }) => {
		if (!emailAuthEnabled) {
			throw redirect(302, '/auth/login');
		}

		const formData = await request.formData();
		const email = String(formData.get('email') ?? '').trim();

		if (!email) {
			return fail(400, { error: 'Email is required' });
		}

		try {
			await auth.api.requestPasswordReset({
				body: {
					email,
					redirectTo: '/auth/reset-password'
				},
				headers: request.headers
			});
		} catch (err) {
			if (err instanceof APIError) {
				return fail(err.statusCode, { error: err.message });
			}
			throw err;
		}

		return {
			success: 'If an account with that email exists, a password reset link has been sent.'
		};
	}
};
