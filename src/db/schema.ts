import { sql } from "drizzle-orm";
import { int, sqliteTable, text, real } from "drizzle-orm/sqlite-core";

export const usersTable = sqliteTable("users", {
  id: int().primaryKey({ autoIncrement: true }),
  username: text().notNull(),
  name: text(),
  email: text().notNull().unique(),
  role: text().notNull().default("Customer"),
  posts: int(),
});

export const userCoursesTable = sqliteTable("user_courses", {
  id: int().primaryKey({ autoIncrement: true }),
  user_id: int()
    .references(() => usersTable.id)
    .notNull(),
  course_id: int()
    .references(() => coursesTable.id)
    .notNull(),
});

export const userCertificatesTable = sqliteTable("user_certificates", {
  id: int().primaryKey({ autoIncrement: true }),
  user_course_id: int()
    .references(() => userCoursesTable.id)
    .notNull(),
  createdAt: text("timestamp")
    .notNull()
    .default(sql`(current_timestamp)`),
  CIN: text().notNull(),
});

export const coursesTable = sqliteTable("courses", {
  id: int().primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  shortDescription: text("shortDescription").notNull(),
  imageUrl: text("imageUrl").notNull(),
  price: real("price").notNull(),
  duration: int("duration").notNull(),
  total_enrolled: int("total_enrolled").notNull().default(0),
});

export const courseTagsTable = sqliteTable("course_tags", {
  id: int().primaryKey({ autoIncrement: true }),
  course_id: int("course_id")
    .references(() => coursesTable.id)
    .notNull(),
  tag_id: int("tag_id")
    .references(() => tagsTable.id)
    .notNull(),
});

export const tagsTable = sqliteTable("tags", {
  id: int().primaryKey({ autoIncrement: true }),
  tag_name: text().notNull(),
});

export const courseChapterTable = sqliteTable("Course_Chapters", {
  id: int().primaryKey({ autoIncrement: true }),
  course_id: int("course_id")
    .references(() => coursesTable.id)
    .notNull(),
  title: text("title").notNull(),
  pass_score: int("pass_score").notNull().default(0),
  order: int("order").notNull(),
});

export const chapterVideosTable = sqliteTable("Chapter_Videos", {
  id: int().primaryKey({ autoIncrement: true }),
  chapter_id: int("chapter_id")
    .references(() => courseChapterTable.id)
    .notNull(),
  title: text("title").notNull(),
  video_link: text("video_link").notNull(),
  duration: int("duration").notNull(),
  is_locked: int("is_locked").notNull().default(1),
});

export const quizzesTable = sqliteTable("Quizzes", {
  id: int().primaryKey({ autoIncrement: true }),
  chapter_id: int("chapter_id")
    .references(() => courseChapterTable.id)
    .notNull(),
  duration: int("duration").notNull(),
});

export const quizQuestionsTable = sqliteTable("Quiz_Questions", {
  id: int().primaryKey({ autoIncrement: true }),
  quiz_id: int("quiz_id")
    .references(() => quizzesTable.id)
    .notNull(),
  question_text: text("question_text").notNull(),
  question_type: text("question_type", {
    enum: ["multiple_choice", "short_answer"],
  }).notNull(),
  order: int("order"),
});

export const quizOptions = sqliteTable("Quiz_Options", {
  id: int().primaryKey({ autoIncrement: true }),
  question_id: int("question_id")
    .references(() => quizQuestionsTable.id)
    .notNull(),
  option_text: text("option_text"),
  question_imgUrl: text("question_imgUrl"),
  is_correct: int("is_correct").notNull().default(0),
});

export const stripeLogsTable = sqliteTable("stripe_logs", {
  id: int("id").primaryKey({ autoIncrement: true }),
  event_id: text("event_id").notNull(), // Stripe Event ID (예: evt_1234)
  event_type: text("event_type").notNull(), // 예: checkout.session.completed
  payload: text("payload").notNull(), // JSON.stringify(event)
  createdAt: text("timestamp")
    .notNull()
    .default(sql`(current_timestamp)`),
});

export const userProgressTable = sqliteTable("user_progress", {
  id: int().primaryKey({ autoIncrement: true }),
  user_id: int()
    .references(() => usersTable.id)
    .notNull(),
  lesson_id: int().references(() => chapterVideosTable.id),
  quiz_id: int().references(() => quizzesTable.id),

  completed_at: text("completed_at").default(sql`(current_timestamp)`),

  last_watched_seconds: int("last_watched_seconds").default(0),

  score: int("score"),
  passed: int("passed"), // 퀴즈의 경우, 1: 패스, 0: 실패, 레슨(영상)의 경우, 1: 시청함, 0: 아직 안함.
});

export const userAnswersTable = sqliteTable("user_answers", {
  id: int().primaryKey({ autoIncrement: true }),
  progress_id: int()
    .references(() => userProgressTable.id)
    .notNull(),
  question_id: int()
    .references(() => quizQuestionsTable.id)
    .notNull(),
  user_answer: text("user_answer").notNull(),
  is_correct: int("is_correct"),
});

export const stripeLogsTable = sqliteTable("stripe_logs", {
  id: int("id").primaryKey({ autoIncrement: true }),
  event_id: text("event_id").notNull(), // Stripe Event ID (예: evt_1234)
  event_type: text("event_type").notNull(), // 예: checkout.session.completed
  payload: text("payload").notNull(), // JSON.stringify(event)
  createdAt: text("timestamp")
    .notNull()
    .default(sql`(current_timestamp)`),
});

export type Tag = typeof tagsTable.$inferSelect;
export type Course = typeof coursesTable.$inferSelect;
export type Chapter = typeof courseChapterTable.$inferSelect;
export type Lesson = typeof chapterVideosTable.$inferSelect;
export type Quiz = typeof quizzesTable.$inferSelect;
export type QuizQuestions = typeof quizQuestionsTable.$inferSelect;
