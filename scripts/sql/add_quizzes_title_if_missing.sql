-- Production-safe: idempotent. Run against your production Postgres (Dashboard SQL or psql).
-- Adds the same column as drizzle/0003_quiz_title.sql
ALTER TABLE "Quizzes" ADD COLUMN IF NOT EXISTS "title" text DEFAULT '' NOT NULL;
