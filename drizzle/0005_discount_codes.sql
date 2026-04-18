WITH duplicate_user_courses AS (
	SELECT
		id,
		ROW_NUMBER() OVER (
			PARTITION BY "user_id", "course_id"
			ORDER BY "id"
		) AS duplicate_rank
	FROM "user_courses"
)
DELETE FROM "user_courses"
WHERE "id" IN (
	SELECT "id"
	FROM duplicate_user_courses
	WHERE duplicate_rank > 1
);
--> statement-breakpoint
CREATE UNIQUE INDEX "user_courses_user_id_course_id_idx" ON "user_courses" USING btree ("user_id","course_id");
--> statement-breakpoint
CREATE TABLE "discount_codes" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"discount_type" text NOT NULL,
	"discount_value" real NOT NULL,
	"course_id" integer,
	"is_active" integer DEFAULT 1 NOT NULL,
	"created_by" integer,
	"created_at" text DEFAULT current_timestamp NOT NULL,
	"updated_at" text DEFAULT current_timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "discount_codes" ADD CONSTRAINT "discount_codes_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "discount_codes" ADD CONSTRAINT "discount_codes_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "discount_codes_code_idx" ON "discount_codes" USING btree ("code");
--> statement-breakpoint
CREATE TABLE "discount_code_redemptions" (
	"id" serial PRIMARY KEY NOT NULL,
	"discount_code_id" integer NOT NULL,
	"discount_code" text NOT NULL,
	"discount_type" text NOT NULL,
	"discount_value" real NOT NULL,
	"user_id" integer NOT NULL,
	"course_id" integer NOT NULL,
	"stripe_session_id" text NOT NULL,
	"stripe_payment_intent_id" text,
	"amount_before" real NOT NULL,
	"discount_amount" real NOT NULL,
	"amount_after" real NOT NULL,
	"currency" text DEFAULT 'usd' NOT NULL,
	"created_at" text DEFAULT current_timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "discount_code_redemptions" ADD CONSTRAINT "discount_code_redemptions_discount_code_id_discount_codes_id_fk" FOREIGN KEY ("discount_code_id") REFERENCES "public"."discount_codes"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "discount_code_redemptions" ADD CONSTRAINT "discount_code_redemptions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "discount_code_redemptions" ADD CONSTRAINT "discount_code_redemptions_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "discount_code_redemptions_session_course_idx" ON "discount_code_redemptions" USING btree ("stripe_session_id","course_id");
