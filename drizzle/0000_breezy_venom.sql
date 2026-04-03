CREATE TABLE "Chapter_Videos" (
	"id" serial PRIMARY KEY NOT NULL,
	"chapter_id" integer NOT NULL,
	"title" text NOT NULL,
	"video_link" text NOT NULL,
	"duration" integer NOT NULL,
	"is_locked" integer DEFAULT 1 NOT NULL,
	"order" integer
);
--> statement-breakpoint
CREATE TABLE "Course_Chapters" (
	"id" serial PRIMARY KEY NOT NULL,
	"course_id" integer NOT NULL,
	"title" text NOT NULL,
	"pass_score" integer DEFAULT 0 NOT NULL,
	"order" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "course_tags" (
	"id" serial PRIMARY KEY NOT NULL,
	"course_id" integer NOT NULL,
	"tag_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "courses" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"shortDescription" text NOT NULL,
	"imageUrl" text NOT NULL,
	"price" real NOT NULL,
	"duration" integer NOT NULL,
	"total_enrolled" integer DEFAULT 0 NOT NULL,
	"certificate_enabled" integer DEFAULT 0 NOT NULL,
	"is_active" integer DEFAULT 1 NOT NULL,
	"deleted_at" text
);
--> statement-breakpoint
CREATE TABLE "linkedin_recommendations" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"recommender_name" text NOT NULL,
	"profile_image_url" text NOT NULL,
	"content" text NOT NULL,
	"position" text,
	"company" text,
	"is_active" integer DEFAULT 1 NOT NULL,
	"created_at" text DEFAULT current_timestamp NOT NULL,
	"updated_at" text DEFAULT current_timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "Quiz_Options" (
	"id" serial PRIMARY KEY NOT NULL,
	"question_id" integer NOT NULL,
	"option_text" text,
	"question_imgUrl" text,
	"is_correct" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "Quiz_Questions" (
	"id" serial PRIMARY KEY NOT NULL,
	"quiz_id" integer NOT NULL,
	"question_text" text NOT NULL,
	"question_type" text NOT NULL,
	"order" integer
);
--> statement-breakpoint
CREATE TABLE "Quizzes" (
	"id" serial PRIMARY KEY NOT NULL,
	"chapter_id" integer NOT NULL,
	"duration" integer NOT NULL,
	"order" integer
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "roles_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "stripe_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_id" text NOT NULL,
	"user_id" integer NOT NULL,
	"course_id" integer NOT NULL,
	"amount" real NOT NULL,
	"event_type" text NOT NULL,
	"payload" text NOT NULL,
	"createdAt" text DEFAULT current_timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stripe_payment_details" (
	"id" serial PRIMARY KEY NOT NULL,
	"stripe_log_id" integer NOT NULL,
	"session_id" text,
	"payment_intent_id" text,
	"payment_status" text,
	"customer_email" text,
	"metadata_user_email" text,
	"course_ids" text,
	"amount_total" real,
	"currency" text,
	"createdAt" text DEFAULT current_timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tags" (
	"id" serial PRIMARY KEY NOT NULL,
	"tag_name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_answers" (
	"id" serial PRIMARY KEY NOT NULL,
	"progress_id" integer NOT NULL,
	"question_id" integer NOT NULL,
	"user_answer" text NOT NULL,
	"is_correct" integer
);
--> statement-breakpoint
CREATE TABLE "user_certificates" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_course_id" integer NOT NULL,
	"createdAt" text DEFAULT current_timestamp NOT NULL,
	"CIN" text NOT NULL,
	"certificate_url" text,
	"issued_date" text DEFAULT current_timestamp NOT NULL,
	"certificate_name" text
);
--> statement-breakpoint
CREATE TABLE "user_courses" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"course_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_progress" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"lesson_id" integer,
	"quiz_id" integer,
	"completed_at" text DEFAULT current_timestamp,
	"last_watched_seconds" real DEFAULT 0,
	"score" integer,
	"passed" integer
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"firstname" text,
	"lastname" text,
	"email" text NOT NULL,
	"role_id" integer NOT NULL,
	"posts" integer,
	"languageSpoken" text,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "Chapter_Videos" ADD CONSTRAINT "Chapter_Videos_chapter_id_Course_Chapters_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."Course_Chapters"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Course_Chapters" ADD CONSTRAINT "Course_Chapters_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_tags" ADD CONSTRAINT "course_tags_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_tags" ADD CONSTRAINT "course_tags_tag_id_tags_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."tags"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "linkedin_recommendations" ADD CONSTRAINT "linkedin_recommendations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Quiz_Options" ADD CONSTRAINT "Quiz_Options_question_id_Quiz_Questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."Quiz_Questions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Quiz_Questions" ADD CONSTRAINT "Quiz_Questions_quiz_id_Quizzes_id_fk" FOREIGN KEY ("quiz_id") REFERENCES "public"."Quizzes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "Quizzes" ADD CONSTRAINT "Quizzes_chapter_id_Course_Chapters_id_fk" FOREIGN KEY ("chapter_id") REFERENCES "public"."Course_Chapters"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stripe_logs" ADD CONSTRAINT "stripe_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stripe_logs" ADD CONSTRAINT "stripe_logs_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stripe_payment_details" ADD CONSTRAINT "stripe_payment_details_stripe_log_id_stripe_logs_id_fk" FOREIGN KEY ("stripe_log_id") REFERENCES "public"."stripe_logs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_answers" ADD CONSTRAINT "user_answers_progress_id_user_progress_id_fk" FOREIGN KEY ("progress_id") REFERENCES "public"."user_progress"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_answers" ADD CONSTRAINT "user_answers_question_id_Quiz_Questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."Quiz_Questions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_certificates" ADD CONSTRAINT "user_certificates_user_course_id_user_courses_id_fk" FOREIGN KEY ("user_course_id") REFERENCES "public"."user_courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_courses" ADD CONSTRAINT "user_courses_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_courses" ADD CONSTRAINT "user_courses_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_lesson_id_Chapter_Videos_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."Chapter_Videos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_quiz_id_Quizzes_id_fk" FOREIGN KEY ("quiz_id") REFERENCES "public"."Quizzes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "stripe_payment_details_stripe_log_id_idx" ON "stripe_payment_details" USING btree ("stripe_log_id");