import { desc, eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import { article } from '#lib/server/db/schema.ts';
import { user } from '#lib/server/db/auth.schema.ts';

export const load: PageServerLoad = async () => {
	const latestArticles = await db
		.select({
			id: article.id,
			title: article.title,
			createdAt: article.createdAt,
			authorUsername: user.username
		})
		.from(article)
		.leftJoin(user, eq(article.userId, user.id))
		.where(eq(article.status, 'approved'))
		.orderBy(desc(article.createdAt), desc(article.id))
		.limit(5);

	return { latestArticles };
};
