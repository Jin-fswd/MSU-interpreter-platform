CREATE TABLE `Chapter_Videos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`chapter_id` integer NOT NULL,
	`title` text NOT NULL,
	`video_link` text NOT NULL,
	`duration` integer NOT NULL,
	`is_locked` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`chapter_id`) REFERENCES `Course_Chapters`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `Course_Chapters` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`course_id` integer NOT NULL,
	`title` text NOT NULL,
	`pass_score` integer DEFAULT 0 NOT NULL,
	`order` integer NOT NULL,
	FOREIGN KEY (`course_id`) REFERENCES `courses`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `Quiz_Options` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`question_id` integer NOT NULL,
	`option_text` text,
	`question_imgUrl` text,
	`is_correct` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`question_id`) REFERENCES `Quiz_Questions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `Quiz_Questions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`quiz_id` integer NOT NULL,
	`question_text` text NOT NULL,
	`question_type` text NOT NULL,
	`order` integer,
	FOREIGN KEY (`quiz_id`) REFERENCES `Quizzes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `Quizzes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`chapter_id` integer NOT NULL,
	`duration` integer NOT NULL,
	FOREIGN KEY (`chapter_id`) REFERENCES `Course_Chapters`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_courses` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`shortDescription` text NOT NULL,
	`imageUrl` text NOT NULL,
	`price` integer NOT NULL,
	`duration` integer NOT NULL,
	`total_enrolled` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_courses`("id", "title", "description", "shortDescription", "imageUrl", "price", "duration", "total_enrolled") SELECT "id", "title", "description", "shortDescription", "imageUrl", "price", "duration", "total_enrolled" FROM `courses`;--> statement-breakpoint
DROP TABLE `courses`;--> statement-breakpoint
ALTER TABLE `__new_courses` RENAME TO `courses`;--> statement-breakpoint
PRAGMA foreign_keys=ON;