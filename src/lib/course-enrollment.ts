import { and, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { coursesTable, userCoursesTable, usersTable } from "@/db/schema";

export function parseCourseIds(rawCourseIds?: string): number[] {
  if (!rawCourseIds) {
    return [];
  }

  try {
    const parsed = JSON.parse(rawCourseIds);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return [...new Set(parsed)]
      .map((courseId) => Number.parseInt(String(courseId), 10))
      .filter((courseId) => Number.isInteger(courseId) && courseId > 0);
  } catch (error) {
    console.error("Failed to parse course IDs from checkout metadata:", error);
    return [];
  }
}

export async function ensureUserCourseEnrollments(
  userEmail: string,
  courseIds: number[]
) {
  const users = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, userEmail))
    .limit(1);

  const user = users[0];

  if (!user) {
    return { userId: null, insertedCourseIds: [] as number[] };
  }

  const insertedCourseIds: number[] = [];

  await db.transaction(async (tx) => {
    for (const courseId of courseIds) {
      const existingEnrollment = await tx
        .select({ id: userCoursesTable.id })
        .from(userCoursesTable)
        .where(
          and(
            eq(userCoursesTable.user_id, user.id),
            eq(userCoursesTable.course_id, courseId)
          )
        )
        .limit(1);

      if (existingEnrollment.length > 0) {
        continue;
      }

      await tx.insert(userCoursesTable).values({
        user_id: user.id,
        course_id: courseId,
      });

      await tx
        .update(coursesTable)
        .set({
          total_enrolled: sql`${coursesTable.total_enrolled} + 1`,
        })
        .where(eq(coursesTable.id, courseId));

      insertedCourseIds.push(courseId);
    }
  });

  return {
    userId: user.id,
    insertedCourseIds,
  };
}
