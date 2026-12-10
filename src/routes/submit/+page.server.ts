import { fail, redirect } from '@sveltejs/kit';
import { max, sql } from 'drizzle-orm';
import type { PageServerLoad, Actions } from './$types';
import { getSessionUser } from '#lib/server/auth-helpers.ts';
import { db } from '#lib/server/db/index.ts';
import { article } from '#lib/server/db/schema.ts';

export const load: PageServerLoad = async (event) => {
	const user = await getSessionUser(event);
	return { user };
};

export const actions: Actions = {
	default: async (event) => {
		const user = await getSessionUser(event);
		const formData = await event.request.formData();
		const title = formData.get('title');
		const content = formData.get('content');

		if (typeof title !== 'string' || !title.trim()) {
			return fail(400, { error: 'Title is required' });
		}

		await db.transaction(async (tx) => {
			await tx.execute(sql`SELECT pg_advisory_xact_lock(7421902)`);
			const [orderRow] = await tx.select({ maxOrder: max(article.queueOrder) }).from(article);
			const nextOrder = (orderRow?.maxOrder ?? 0) + 1;

			await tx.insert(article).values({
				title: title.trim(),
				content: typeof content === 'string' ? content.trim() : '',
				userId: user.id,
				status: 'submitted',
				queueOrder: nextOrder
			});
		});

		throw redirect(302, '/dashboard');
	}
};
