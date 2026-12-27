CREATE TABLE "class_work" (
	"class_id" text NOT NULL,
	"kind" text NOT NULL,
	"state" text NOT NULL,
	"url" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "class_work_class_id_kind_pk" PRIMARY KEY("class_id","kind")
);
--> statement-breakpoint
ALTER TABLE "class_work" ADD CONSTRAINT "class_work_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;