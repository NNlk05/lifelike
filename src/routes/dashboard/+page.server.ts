import { fail } from '@sveltejs/kit';
import { and, desc, eq } from 'drizzle-orm';
import { getSessionUser } from '#lib/server/auth-helpers.ts';
import { emailAuthEnabled } from '#lib/server/auth-config.ts';
import { isPlaceholderEmail } from '#lib/auth-email.ts';
import { db } from '#lib/server/db/index.ts';
import { article } from '#lib/server/db/schema.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const user = await getSessionUser(event);
	const submissions = await db
		.select({
			id: article.id,
			title: article.title,
			content: article.content,
			status: article.status,
			createdAt: article.createdAt
		})
		.from(article)
		.where(eq(article.userId, user.id))
		.orderBy(desc(article.createdAt));

	return {
		user,
		submissions,
		emailAuthEnabled,
		needsEmailMigration: emailAuthEnabled && isPlaceholderEmail(user.email)
	};
};

export const actions: Actions = {
	deleteSubmission: async (event) => {
		const user = await getSessionUser(event);
		const formData = await event.request.formData();
		const id = Number(formData.get('id'));

		if (!Number.isInteger(id)) {
			return fail(400, { error: 'Invalid submission ID' });
		}

		const deleted = await db
			.delete(article)
			.where(and(eq(article.id, id), eq(article.userId, user.id), eq(article.status, 'submitted')))
			.returning({ id: article.id });

		if (deleted.length === 0) {
			return fail(404, { error: 'Submission not found or already approved' });
		}

		return { success: true };
	}
};
