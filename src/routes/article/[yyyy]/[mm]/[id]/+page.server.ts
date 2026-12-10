import { error } from '@sveltejs/kit';
import { and, eq, gte, lt } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import { article } from '#lib/server/db/schema.ts';

export const load: PageServerLoad = async ({ params }) => {
	const year = Number(params.yyyy);
	const month = Number(params.mm);

	if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
		throw error(404, 'Invalid article date');
	}

	const idNum = Number(params.id);

	if (!Number.isFinite(idNum) || !Number.isInteger(idNum)) {
		throw error(404, 'Invalid article id');
	}

	const start = Date.UTC(year, month - 1, 1);
	const end = Date.UTC(year, month, 1);

	const row = await db
		.select({
			id: article.id,
			title: article.title,
			content: article.content,
			createdAt: article.createdAt
		})
		.from(article)
		.where(
			and(
				eq(article.id, idNum),
				eq(article.status, 'approved'),
				gte(article.createdAt, new Date(start)),
				lt(article.createdAt, new Date(end))
			)
		)
		.limit(1);

	if (!row[0]) {
		throw error(404, 'Article not found');
	}

	return { year, month, article: row[0] };
};
