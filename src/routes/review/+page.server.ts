import { fail } from '@sveltejs/kit';
import { and, asc, desc, eq } from 'drizzle-orm';
import type { PageServerLoad, Actions } from './$types';
import { db } from '#lib/server/db/index.ts';
import { article } from '#lib/server/db/schema.ts';
import { user } from '#lib/server/db/auth.schema.ts';
import { requireModerator } from '#lib/server/auth-helpers.ts';

async function reorderSubmission(articleId: number, direction: -1 | 1) {
	return db.transaction(async (tx) => {
		const items = await tx
			.select({ id: article.id })
			.from(article)
			.where(eq(article.status, 'submitted'))
			.orderBy(asc(article.queueOrder), asc(article.id))
			.for('update');

		const currentIndex = items.findIndex((item) => item.id === articleId);
		if (currentIndex === -1) return false;

		const targetIndex = currentIndex + direction;
		if (targetIndex < 0 || targetIndex >= items.length) return true;

		const [moved] = items.splice(currentIndex, 1);
		items.splice(targetIndex, 0, moved);

		for (let index = 0; index < items.length; index++) {
			await tx.update(article).set({ queueOrder: index }).where(eq(article.id, items[index].id));
		}
		return true;
	});
}

export const load: PageServerLoad = async (event) => {
	const currentUser = await requireModerator(event);

	const queue = await db
		.select({
			id: article.id,
			title: article.title,
			content: article.content,
			queueOrder: article.queueOrder,
			createdAt: article.createdAt,
			authorUsername: user.username
		})
		.from(article)
		.leftJoin(user, eq(article.userId, user.id))
		.where(eq(article.status, 'submitted'))
		.orderBy(asc(article.queueOrder), asc(article.id));

	const newsletter = await db
		.select({
			id: article.id,
			title: article.title,
			content: article.content,
			reviewedAt: article.reviewedAt,
			authorUsername: user.username
		})
		.from(article)
		.leftJoin(user, eq(article.userId, user.id))
		.where(eq(article.status, 'approved'))
		.orderBy(asc(article.queueOrder), desc(article.reviewedAt));

	return { currentUser, queue, newsletter };
};

export const actions: Actions = {
	approve: async (event) => {
		const moderator = await requireModerator(event);
		const formData = await event.request.formData();
		const id = Number(formData.get('id'));
		if (!Number.isInteger(id)) return fail(400, { error: 'Invalid submission ID' });

		const updated = await db
			.update(article)
			.set({ status: 'approved', reviewedById: moderator.id, reviewedAt: new Date() })
			.where(and(eq(article.id, id), eq(article.status, 'submitted')))
			.returning({ id: article.id });
		if (updated.length === 0) return fail(404, { error: 'Submission not found' });
		return { success: true };
	},
	unapprove: async (event) => {
		await requireModerator(event);
		const formData = await event.request.formData();
		const id = Number(formData.get('id'));
		if (!Number.isInteger(id)) return fail(400, { error: 'Invalid article ID' });

		const updated = await db
			.update(article)
			.set({ status: 'submitted', reviewedById: null, reviewedAt: null })
			.where(and(eq(article.id, id), eq(article.status, 'approved')))
			.returning({ id: article.id });
		if (updated.length === 0) return fail(404, { error: 'Article not found' });
		return { success: true };
	},
	remove: async (event) => {
		await requireModerator(event);
		const formData = await event.request.formData();
		const id = Number(formData.get('id'));
		if (!Number.isInteger(id)) return fail(400, { error: 'Invalid article ID' });

		const deleted = await db
			.delete(article)
			.where(eq(article.id, id))
			.returning({ id: article.id });
		if (deleted.length === 0) return fail(404, { error: 'Article not found' });
		return { success: true };
	},
	moveUp: async (event) => {
		await requireModerator(event);
		const formData = await event.request.formData();
		const id = Number(formData.get('id'));
		if (!Number.isInteger(id)) return fail(400, { error: 'Invalid submission ID' });

		const ok = await reorderSubmission(id, -1);
		if (!ok) return fail(404, { error: 'Submission not found' });
		return { success: true };
	},
	moveDown: async (event) => {
		await requireModerator(event);
		const formData = await event.request.formData();
		const id = Number(formData.get('id'));
		if (!Number.isInteger(id)) return fail(400, { error: 'Invalid submission ID' });

		const ok = await reorderSubmission(id, 1);
		if (!ok) return fail(404, { error: 'Submission not found' });
		return { success: true };
	}
};
