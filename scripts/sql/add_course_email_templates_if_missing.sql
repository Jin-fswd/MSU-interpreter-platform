-- Production-safe migration for per-course certificate email templates.
-- Creates the course_email_templates table if it does not exist and adds
-- foreign keys / unique index conditionally. Existing email_templates is
-- left untouched.

CREATE TABLE IF NOT EXISTS "course_email_templates" (
  "id" serial PRIMARY KEY,
  "course_id" integer NOT NULL,
  "template_key" text NOT NULL DEFAULT 'certificate_issued',
  "subject" text NOT NULL,
  "html_body" text NOT NULL,
  "is_active" integer NOT NULL DEFAULT 1,
  "updated_by" integer,
  "created_at" text NOT NULL DEFAULT current_timestamp,
  "updated_at" text NOT NULL DEFAULT current_timestamp
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'course_email_templates_course_id_courses_id_fk'
  ) THEN
    ALTER TABLE "course_email_templates"
    ADD CONSTRAINT "course_email_templates_course_id_courses_id_fk"
    FOREIGN KEY ("course_id") REFERENCES "courses"("id")
    ON DELETE NO ACTION
    ON UPDATE NO ACTION;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'course_email_templates_updated_by_users_id_fk'
  ) THEN
    ALTER TABLE "course_email_templates"
    ADD CONSTRAINT "course_email_templates_updated_by_users_id_fk"
    FOREIGN KEY ("updated_by") REFERENCES "users"("id")
    ON DELETE NO ACTION
    ON UPDATE NO ACTION;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "course_email_templates_course_key_idx"
  ON "course_email_templates" ("course_id", "template_key");
