import { sql } from "drizzle-orm";
import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";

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
  title: text().notNull(),
  description: text().notNull(),
  shortDescription: text().notNull(),
  price: int(),
  duration: int().notNull(),
  total_enrolled: int().notNull().default(0),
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
