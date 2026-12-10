import { fail, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { auth } from '#lib/server/auth.ts';
import { db } from '#lib/server/db/index.ts';
import { session, user } from '#lib/server/db/auth.schema.ts';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '#lib/server/auth-helpers.ts';
import { isUserRank } from '#lib/roles.ts';
import { emailAuthEnabled } from '#lib/server/auth-config.ts';

export const load: PageServerLoad = async (event) => {
	const currentUser = await requireAdmin(event);
	const users = await db
		.select({
			id: user.id,
			username: user.username,
			email: user.email,
			role: user.role,
			createdAt: user.createdAt
		})
		.from(user)
		.orderBy(user.createdAt);
	return { currentUser, users, emailAuthEnabled };
};

export const actions: Actions = {
	setRank: async (event) => {
		const admin = await requireAdmin(event);
		const formData = await event.request.formData();
		const userId = formData.get('userId');
		const rank = formData.get('rank');

		if (typeof userId !== 'string' || !userId) {
			return fail(400, { error: 'User ID is required' });
		}
		if (typeof rank !== 'string' || !isUserRank(rank)) {
			return fail(400, { error: 'Invalid rank' });
		}
		if (userId === admin.id && rank !== 'admin') {
			return fail(400, { error: 'You cannot change your own admin rank' });
		}

		await db.update(user).set({ role: rank }).where(eq(user.id, userId));
		return { success: true, message: 'Rank updated.' };
	},
	resetPassword: async (event) => {
		const admin = await requireAdmin(event);
		const formData = await event.request.formData();
		const userId = formData.get('userId');
		const newPassword = formData.get('newPassword');

		if (typeof userId !== 'string' || !userId) {
			return fail(400, { error: 'User ID is required' });
		}
		if (typeof newPassword !== 'string' || newPassword.length < 8) {
			return fail(400, { error: 'Password must be at least 8 characters' });
		}

		const ctx = await auth.$context;
		const hashedPassword = await ctx.password.hash(newPassword);
		await ctx.internalAdapter.updatePassword(userId, hashedPassword);

		if (userId !== admin.id) {
			await db.delete(session).where(eq(session.userId, userId));
		}

		return { success: true, message: 'Password reset.' };
	},
	deleteUser: async (event) => {
		const admin = await requireAdmin(event);
		const formData = await event.request.formData();
		const userId = formData.get('userId');

		if (typeof userId !== 'string' || !userId) {
			return fail(400, { error: 'User ID is required' });
		}

		if (userId === admin.id) {
			await auth.api.signOut({ headers: event.request.headers });
		}

		const deleted = await db.delete(user).where(eq(user.id, userId)).returning({ id: user.id });

		if (deleted.length === 0) {
			return fail(404, { error: 'Account not found' });
		}

		if (userId === admin.id) {
			throw redirect(302, '/');
		}

		return { success: true, message: 'Account deleted.' };
	}
};
