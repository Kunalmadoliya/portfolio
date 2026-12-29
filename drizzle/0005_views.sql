CREATE TABLE "views" (
	"page" text NOT NULL,
	"visitor" text NOT NULL,
	"viewed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "views_page_visitor_pk" PRIMARY KEY("page","visitor")
);
