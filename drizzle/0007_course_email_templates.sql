CREATE TABLE "course_email_templates" (
	"id" serial PRIMARY KEY NOT NULL,
	"course_id" integer NOT NULL,
	"template_key" text DEFAULT 'certificate_issued' NOT NULL,
	"subject" text NOT NULL,
	"html_body" text NOT NULL,
	"is_active" integer DEFAULT 1 NOT NULL,
	"updated_by" integer,
	"created_at" text DEFAULT current_timestamp NOT NULL,
	"updated_at" text DEFAULT current_timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "course_email_templates" ADD CONSTRAINT "course_email_templates_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "course_email_templates" ADD CONSTRAINT "course_email_templates_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "course_email_templates_course_key_idx" ON "course_email_templates" USING btree ("course_id","template_key");
