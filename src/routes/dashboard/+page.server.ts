import { auth } from '#lib/server/auth.ts';
import { emailAuthEnabled } from '#lib/server/auth-config.ts';
import { isPlaceholderEmail } from '#lib/auth-email.ts';
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const session = await auth.api.getSession({ headers: event.request.headers });
	if (!session) {
		throw redirect(302, '/auth/login');
	}
	return {
		session,
		user: session.user,
		emailAuthEnabled,
		needsEmailMigration: emailAuthEnabled && isPlaceholderEmail(session.user.email)
	};
};
