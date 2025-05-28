"use server";

import { db } from "@/lib/db";
import { eq } from "drizzle-orm";
import {
  coursesTable,
  userCoursesTable,
  usersTable,
  courseChapterTable,
  chapterVideosTable,
} from "../schema";

export async function getAllCourses() {
  try {
    const courses = await db.select().from(coursesTable);

    return courses;
  } catch (error) {
    console.error("Error fetching Courses", error);
    return [];
  }
}

export async function getAllCoursesWithPurchaseStatus(email: string) {
  try {
    const courses = await db.select().from(coursesTable);

    const user = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email));

    // 유저가 구매한 코스 ID만 가져오기
    const purchased = await db
      .select({ course_id: userCoursesTable.course_id })
      .from(userCoursesTable)
      .where(eq(userCoursesTable.user_id, user[0].id));

    const purchasedCourseIds = new Set(purchased.map((p) => p.course_id));

    // 각 코스에 purchased 여부 추가
    const coursesWithStatus = courses.map((course) => ({
      ...course,
      isPurchased: purchasedCourseIds.has(course.id),
    }));

    return coursesWithStatus;
  } catch (error) {
    console.error("Error fetching courses with purchase status", error);
    return [];
  }
}

export async function getChapterByCourseId(courseId: number) {
  try {
    const chapters = await db
      .select()
      .from(courseChapterTable)
      .where(eq(courseChapterTable.course_id, courseId));

    return chapters;
  } catch (error) {
    console.error("Error fetching chapters", error);
    return [];
  }
}

export async function getLessonByChapterId(chapterId: number) {
  try {
    const lessons = await db
      .select()
      .from(chapterVideosTable)
      .where(eq(chapterVideosTable.chapter_id, chapterId));

    console.log(lessons);

    return lessons;
  } catch (error) {
    console.error("Error fetching Lessons", error);
    return [];
  }
}
