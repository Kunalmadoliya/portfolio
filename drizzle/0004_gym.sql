CREATE TABLE "goals" (
	"key" text PRIMARY KEY NOT NULL,
	"text" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gym_days" (
	"date" date PRIMARY KEY NOT NULL,
	"status" text NOT NULL,
	"parts" text[] DEFAULT '{}' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "work" (
	"id" text PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"title" text NOT NULL,
	"url" text,
	"date" date NOT NULL,
	"class_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "work" ADD CONSTRAINT "work_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "work_date_idx" ON "work" USING btree ("date");
--> statement-breakpoint
INSERT INTO "work" ("id", "kind", "title", "url", "date", "class_id") SELECT gen_random_uuid()::text, w."kind", c."title", w."url", c."date", c."id" FROM "class_work" w JOIN "classes" c ON c."id" = w."class_id" WHERE w."state" = 'done';
