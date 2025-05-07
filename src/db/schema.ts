import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const usersTable = sqliteTable("users_table", {
  id: int().primaryKey({ autoIncrement: true }),
  username: text().notNull(),
  name: text(),
  email: text().notNull().unique(),
  role: text().notNull().default("Customer"),
  posts: int(),
});
