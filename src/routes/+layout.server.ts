import type { LayoutServerLoad } from './$types';
import { auth } from '#lib/server/auth.ts';
import { emailAuthEnabled } from '#lib/server/auth-config.ts';
import { isPlaceholderEmail } from '#lib/auth-email.ts';

export const load: LayoutServerLoad = async (event) => {
	const session = await auth.api.getSession({ headers: event.request.headers });
	return {
		user: session?.user ?? null,
		session: session?.session ?? null,
		emailAuthEnabled,
		needsEmailMigration: Boolean(
			emailAuthEnabled && session && isPlaceholderEmail(session.user.email)
		)
	};
};
