import { pgTable, serial, integer, text, timestamp } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { user } from './auth.schema.ts';

export const article = pgTable('article', {
	id: serial('id').primaryKey(),
	title: text('title').notNull(),
	content: text('content'),
	status: text('status').default('submitted').notNull(),
	queueOrder: integer('queue_order').default(0).notNull(),
	createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
	userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
	reviewedById: text('reviewed_by_id').references(() => user.id, { onDelete: 'set null' }),
	reviewedAt: timestamp('reviewed_at', { withTimezone: true })
});

export const articleRelations = relations(article, ({ one }) => ({
	user: one(user, {
		fields: [article.userId],
		references: [user.id],
		relationName: 'articleAuthor'
	}),
	reviewedBy: one(user, {
		fields: [article.reviewedById],
		references: [user.id],
		relationName: 'articleReviewer'
	})
}));

export * from './auth.schema.ts';
