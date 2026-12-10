import type { LayoutServerLoad } from './$types';
import { emailAuthEnabled } from '#lib/server/auth-config.ts';
import { isPlaceholderEmail } from '#lib/auth-email.ts';

export const load: LayoutServerLoad = async (event) => {
	const user = event.locals.user ?? null;
	const session = event.locals.session ?? null;
	const formattedDate = new Intl.DateTimeFormat('en-US', {
		month: 'short',
		year: 'numeric',
		timeZone: 'UTC'
	})
		.format(new Date())
		.toUpperCase();

	return {
		user,
		session,
		emailAuthEnabled,
		needsEmailMigration: Boolean(emailAuthEnabled && user && isPlaceholderEmail(user.email)),
		formattedDate
	};
};
