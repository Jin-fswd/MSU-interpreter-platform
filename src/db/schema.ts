import { sql } from "drizzle-orm";
import {
  integer,
  pgTable,
  text,
  real,
  serial,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const rolesTable = pgTable("roles", {
  id: serial("id").primaryKey().notNull(),
  name: text("name").notNull().unique(),
});

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey().notNull(),
  username: text("username").notNull(),
  firstname: text("firstname"),
  lastname: text("lastname"),
  email: text("email").notNull().unique(),
  role_id: integer("role_id")
    .references(() => rolesTable.id)
    .notNull(),
  posts: integer("posts"),
  languageSpoken: text("languageSpoken"),
});

export const userCoursesTable = pgTable(
  "user_courses",
  {
    id: serial("id").primaryKey().notNull(),
    user_id: integer("user_id")
      .references(() => usersTable.id)
      .notNull(),
    course_id: integer("course_id")
      .references(() => coursesTable.id)
      .notNull(),
  },
  (table) => ({
    userCourseUnique: uniqueIndex("user_courses_user_id_course_id_idx").on(
      table.user_id,
      table.course_id
    ),
  })
);

export const userCertificatesTable = pgTable("user_certificates", {
  id: serial("id").primaryKey().notNull(),
  user_course_id: integer("user_course_id")
    .references(() => userCoursesTable.id)
    .notNull(),
  createdAt: text("createdAt")
    .notNull()
    .default(sql`current_timestamp`),
  CIN: text("CIN").notNull(),
  certificate_url: text("certificate_url"),
  issued_date: text("issued_date")
    .notNull()
    .default(sql`current_timestamp`),
  certificate_name: text("certificate_name"),
});

export const coursesTable = pgTable("courses", {
  id: serial("id").primaryKey().notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  shortDescription: text("shortDescription").notNull(),
  imageUrl: text("imageUrl").notNull(),
  price: real("price").notNull(),
  duration: integer("duration").notNull(),
  total_enrolled: integer("total_enrolled").notNull().default(0),
  certificate_enabled: integer("certificate_enabled").notNull().default(0), // 수료증 발급 여부
  is_active: integer("is_active").notNull().default(1), // 활성화 여부 (1: 활성, 0: 비활성)
  deleted_at: text("deleted_at"), // 삭제(비활성화) 시점
});

export const courseTagsTable = pgTable("course_tags", {
  id: serial("id").primaryKey().notNull(),
  course_id: integer("course_id")
    .references(() => coursesTable.id)
    .notNull(),
  tag_id: integer("tag_id")
    .references(() => tagsTable.id)
    .notNull(),
});

export const tagsTable = pgTable("tags", {
  id: serial("id").primaryKey().notNull(),
  tag_name: text("tag_name").notNull(),
});

export const courseChapterTable = pgTable("Course_Chapters", {
  id: serial("id").primaryKey().notNull(),
  course_id: integer("course_id")
    .references(() => coursesTable.id)
    .notNull(),
  title: text("title").notNull(),
  pass_score: integer("pass_score").notNull().default(0),
  order: integer("order").notNull(),
});

export const chapterVideosTable = pgTable("Chapter_Videos", {
  id: serial("id").primaryKey().notNull(),
  chapter_id: integer("chapter_id")
    .references(() => courseChapterTable.id)
    .notNull(),
  title: text("title").notNull(),
  video_link: text("video_link").notNull(),
  duration: integer("duration").notNull(),
  is_locked: integer("is_locked").notNull().default(1),
  order: integer("order"),
});

export const quizzesTable = pgTable("Quizzes", {
  id: serial("id").primaryKey().notNull(),
  chapter_id: integer("chapter_id")
    .references(() => courseChapterTable.id)
    .notNull(),
  title: text("title").notNull().default(""),
  duration: integer("duration").notNull(),
  order: integer("order"),
});

export const quizQuestionsTable = pgTable("Quiz_Questions", {
  id: serial("id").primaryKey().notNull(),
  quiz_id: integer("quiz_id")
    .references(() => quizzesTable.id)
    .notNull(),
  question_text: text("question_text").notNull(),
  question_type: text("question_type").notNull(),
  order: integer("order"),
});

export const quizOptions = pgTable("Quiz_Options", {
  id: serial("id").primaryKey().notNull(),
  question_id: integer("question_id")
    .references(() => quizQuestionsTable.id)
    .notNull(),
  option_text: text("option_text"),
  question_imgUrl: text("question_imgUrl"),
  is_correct: integer("is_correct").notNull().default(0),
  order: integer("order"),
});

export const userProgressTable = pgTable("user_progress", {
  id: serial("id").primaryKey().notNull(),
  user_id: integer("user_id")
    .references(() => usersTable.id)
    .notNull(),
  lesson_id: integer("lesson_id").references(() => chapterVideosTable.id),
  quiz_id: integer("quiz_id").references(() => quizzesTable.id),
  completed_at: text("completed_at").default(sql`current_timestamp`),
  last_watched_seconds: real("last_watched_seconds").default(0),
  score: integer("score"),
  passed: integer("passed"),
});

export const userAnswersTable = pgTable("user_answers", {
  id: serial("id").primaryKey().notNull(),
  progress_id: integer("progress_id")
    .references(() => userProgressTable.id)
    .notNull(),
  question_id: integer("question_id")
    .references(() => quizQuestionsTable.id)
    .notNull(),
  user_answer: text("user_answer").notNull(),
  is_correct: integer("is_correct"),
});

export const stripeLogsTable = pgTable("stripe_logs", {
  id: serial("id").primaryKey().notNull(),
  event_id: text("event_id"),
  user_id: integer("user_id")
    .references(() => usersTable.id)
    .notNull(),
  course_id: integer("course_id")
    .references(() => coursesTable.id)
    .notNull(),
  amount: real("amount").notNull(),
  event_type: text("event_type").notNull(),
  payload: text("payload").notNull(),
  createdAt: text("createdAt")
    .notNull()
    .default(sql`current_timestamp`),
});

export const stripePaymentDetailsTable = pgTable(
  "stripe_payment_details",
  {
    id: serial("id").primaryKey().notNull(),
    stripe_log_id: integer("stripe_log_id")
      .references(() => stripeLogsTable.id)
      .notNull(),
    session_id: text("session_id"),
    payment_intent_id: text("payment_intent_id"),
    payment_status: text("payment_status"),
    customer_email: text("customer_email"),
    metadata_user_email: text("metadata_user_email"),
    course_ids: text("course_ids"),
    amount_total: real("amount_total"),
    currency: text("currency"),
    createdAt: text("createdAt")
      .notNull()
      .default(sql`current_timestamp`),
  },
  (table) => ({
    stripeLogIdUnique: uniqueIndex("stripe_payment_details_stripe_log_id_idx").on(
      table.stripe_log_id
    ),
  })
);

export const discountCodesTable = pgTable(
  "discount_codes",
  {
    id: serial("id").primaryKey().notNull(),
    code: text("code").notNull(),
    discount_type: text("discount_type").notNull(),
    discount_value: real("discount_value").notNull(),
    course_id: integer("course_id").references(() => coursesTable.id),
    is_active: integer("is_active").notNull().default(1),
    created_by: integer("created_by").references(() => usersTable.id),
    created_at: text("created_at")
      .notNull()
      .default(sql`current_timestamp`),
    updated_at: text("updated_at")
      .notNull()
      .default(sql`current_timestamp`),
  },
  (table) => ({
    codeUnique: uniqueIndex("discount_codes_code_idx").on(table.code),
  })
);

export const discountCodeRedemptionsTable = pgTable(
  "discount_code_redemptions",
  {
    id: serial("id").primaryKey().notNull(),
    discount_code_id: integer("discount_code_id")
      .references(() => discountCodesTable.id)
      .notNull(),
    discount_code: text("discount_code").notNull(),
    discount_type: text("discount_type").notNull(),
    discount_value: real("discount_value").notNull(),
    user_id: integer("user_id")
      .references(() => usersTable.id)
      .notNull(),
    course_id: integer("course_id")
      .references(() => coursesTable.id)
      .notNull(),
    stripe_session_id: text("stripe_session_id").notNull(),
    stripe_payment_intent_id: text("stripe_payment_intent_id"),
    amount_before: real("amount_before").notNull(),
    discount_amount: real("discount_amount").notNull(),
    amount_after: real("amount_after").notNull(),
    currency: text("currency").notNull().default("usd"),
    created_at: text("created_at")
      .notNull()
      .default(sql`current_timestamp`),
  },
  (table) => ({
    sessionCourseUnique: uniqueIndex(
      "discount_code_redemptions_session_course_idx"
    ).on(table.stripe_session_id, table.course_id),
  })
);

export const linkedinRecommendationsTable = pgTable(
  "linkedin_recommendations",
  {
    id: serial("id").primaryKey().notNull(),
    user_id: integer("user_id")
      .references(() => usersTable.id)
      .notNull(),
    recommender_name: text("recommender_name").notNull(),
    profile_image_url: text("profile_image_url").notNull(),
    content: text("content").notNull(),
    position: text("position"), // 직책 (선택사항)
    company: text("company"), // 회사 (선택사항)
    is_active: integer("is_active").notNull().default(1), // 활성화 여부 (관리자 승인)
    created_at: text("created_at")
      .notNull()
      .default(sql`current_timestamp`),
    updated_at: text("updated_at")
      .notNull()
      .default(sql`current_timestamp`),
  }
);

export const emailTemplatesTable = pgTable(
  "email_templates",
  {
    id: serial("id").primaryKey().notNull(),
    template_key: text("template_key").notNull(),
    subject: text("subject").notNull(),
    html_body: text("html_body").notNull(),
    is_active: integer("is_active").notNull().default(1),
    updated_by: integer("updated_by").references(() => usersTable.id),
    created_at: text("created_at")
      .notNull()
      .default(sql`current_timestamp`),
    updated_at: text("updated_at")
      .notNull()
      .default(sql`current_timestamp`),
  },
  (table) => ({
    templateKeyUnique: uniqueIndex("email_templates_template_key_idx").on(
      table.template_key
    ),
  })
);

export const courseEmailTemplatesTable = pgTable(
  "course_email_templates",
  {
    id: serial("id").primaryKey().notNull(),
    course_id: integer("course_id")
      .references(() => coursesTable.id)
      .notNull(),
    template_key: text("template_key").notNull().default("certificate_issued"),
    subject: text("subject").notNull(),
    html_body: text("html_body").notNull(),
    is_active: integer("is_active").notNull().default(1),
    updated_by: integer("updated_by").references(() => usersTable.id),
    created_at: text("created_at")
      .notNull()
      .default(sql`current_timestamp`),
    updated_at: text("updated_at")
      .notNull()
      .default(sql`current_timestamp`),
  },
  (table) => ({
    courseTemplateUnique: uniqueIndex(
      "course_email_templates_course_key_idx"
    ).on(table.course_id, table.template_key),
  })
);

export const faqsTable = pgTable("faqs", {
  id: serial("id").primaryKey().notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sort_order: integer("sort_order").notNull().default(0),
  is_active: integer("is_active").notNull().default(1),
  created_at: text("created_at")
    .notNull()
    .default(sql`current_timestamp`),
  updated_at: text("updated_at")
    .notNull()
    .default(sql`current_timestamp`),
});

export type Tag = typeof tagsTable.$inferSelect;
export type Course = typeof coursesTable.$inferSelect;
export type Chapter = typeof courseChapterTable.$inferSelect;
export type Lesson = typeof chapterVideosTable.$inferSelect;
export type Quiz = typeof quizzesTable.$inferSelect;
export type QuizQuestions = typeof quizQuestionsTable.$inferSelect;
export type LinkedinRecommendation =
  typeof linkedinRecommendationsTable.$inferSelect;
export type EmailTemplate = typeof emailTemplatesTable.$inferSelect;
export type CourseEmailTemplate = typeof courseEmailTemplatesTable.$inferSelect;
export type DiscountCode = typeof discountCodesTable.$inferSelect;
export type FAQ = typeof faqsTable.$inferSelect;
