ALTER TABLE "Quiz_Options" ADD COLUMN "order" integer;
--> statement-breakpoint
WITH ranked_options AS (
  SELECT
    "id",
    ROW_NUMBER() OVER (
      PARTITION BY "question_id"
      ORDER BY "id"
    ) AS option_order
  FROM "Quiz_Options"
)
UPDATE "Quiz_Options" AS qo
SET "order" = ranked_options.option_order
FROM ranked_options
WHERE qo."id" = ranked_options."id";
