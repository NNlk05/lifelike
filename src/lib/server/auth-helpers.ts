import { redirect, type RequestEvent } from '@sveltejs/kit';
import { canModerate, isAdmin } from '#lib/roles.ts';

export async function getSessionUser(event: RequestEvent) {
	if (!event.locals.user) {
		throw redirect(302, '/auth/login');
	}
	return event.locals.user;
}

export async function requireModerator(event: RequestEvent) {
	const user = await getSessionUser(event);
	if (!canModerate(user.role)) {
		throw redirect(302, '/');
	}
	return user;
}

export async function requireAdmin(event: RequestEvent) {
	const user = await getSessionUser(event);
	if (!isAdmin(user.role)) {
		throw redirect(302, '/');
	}
	return user;
}
