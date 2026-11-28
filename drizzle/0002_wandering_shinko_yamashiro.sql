ALTER TABLE "article" ADD COLUMN "status" text DEFAULT 'submitted' NOT NULL;
ALTER TABLE "article" ADD COLUMN "reviewed_at" timestamp with time zone;
ALTER TABLE "article" ADD COLUMN "reviewed_by_id" text;
ALTER TABLE "user" ADD COLUMN "role" text DEFAULT 'user' NOT NULL;
ALTER TABLE "article" ADD CONSTRAINT "article_reviewed_by_id_user_id_fk" FOREIGN KEY ("reviewed_by_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;