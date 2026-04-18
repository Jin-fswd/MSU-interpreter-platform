-- Production-safe migration for certificate email templates.
-- Creates the template table if it does not exist and seeds the default
-- certificate issuance template only when it is missing.

CREATE TABLE IF NOT EXISTS "email_templates" (
  "id" serial PRIMARY KEY,
  "template_key" text NOT NULL,
  "subject" text NOT NULL,
  "html_body" text NOT NULL,
  "is_active" integer DEFAULT 1 NOT NULL,
  "updated_by" integer,
  "created_at" text DEFAULT current_timestamp NOT NULL,
  "updated_at" text DEFAULT current_timestamp NOT NULL
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'email_templates_updated_by_users_id_fk'
  ) THEN
    ALTER TABLE "email_templates"
    ADD CONSTRAINT "email_templates_updated_by_users_id_fk"
    FOREIGN KEY ("updated_by") REFERENCES "users"("id")
    ON DELETE NO ACTION
    ON UPDATE NO ACTION;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "email_templates_template_key_idx"
  ON "email_templates" ("template_key");

INSERT INTO "email_templates" ("template_key", "subject", "html_body", "is_active")
VALUES (
  'certificate_issued',
  'Your certificate is ready for {{courseTitle}}',
  '<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;"><p>Hello {{userName}},</p><p>Your certificate for <strong>{{courseTitle}}</strong> has been issued.</p><p>Certificate name: <strong>{{certificateName}}</strong><br />Issue date: <strong>{{issuedDate}}</strong><br />Certificate ID: <strong>{{cin}}</strong></p><p><a href="{{certificateUrl}}" style="display: inline-block; padding: 10px 16px; background-color: #717f64; color: #ffffff; text-decoration: none; border-radius: 6px;">View certificate</a></p><p>Thank you.</p></div>',
  1
)
ON CONFLICT ("template_key") DO NOTHING;
