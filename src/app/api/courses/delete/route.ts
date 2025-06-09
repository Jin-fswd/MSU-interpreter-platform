import {
  coursesTable,
  courseChapterTable,
  chapterVideosTable,
  quizzesTable,
  quizQuestionsTable,
  quizOptions,
  userProgressTable,
  userAnswersTable,
} from "@/db/schema";

import { db } from "@/lib/db";
import { eq, inArray, or } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const courseId = parseInt(body.courseId, 10);

    if (isNaN(courseId)) {
      return NextResponse.json(
        { error: "Invalid course ID." },
        { status: 400 }
      );
    }

    // 1. 관련 챕터 ID 조회
    const chapters = await db
      .select({ id: courseChapterTable.id })
      .from(courseChapterTable)
      .where(eq(courseChapterTable.course_id, courseId));
    const chapterIds = chapters.map((ch) => ch.id);

    // 2. 각 챕터에 연결된 퀴즈, 레슨 ID 조회
    const quizzes = await db
      .select({ id: quizzesTable.id })
      .from(quizzesTable)
      .where(inArray(quizzesTable.chapter_id, chapterIds));
    const quizIds = quizzes.map((q) => q.id);

    const lessons = await db
      .select({ id: chapterVideosTable.id })
      .from(chapterVideosTable)
      .where(inArray(chapterVideosTable.chapter_id, chapterIds));
    const lessonIds = lessons.map((l) => l.id);

    // 3. 유저 진도 조회 및 삭제
    const progresses = await db
      .select({ id: userProgressTable.id })
      .from(userProgressTable)
      .where(
        or(
          inArray(userProgressTable.lesson_id, lessonIds),
          inArray(userProgressTable.quiz_id, quizIds)
        )
      );
    const progressIds = progresses.map((p) => p.id);

    if (progressIds.length > 0) {
      await db
        .delete(userAnswersTable)
        .where(inArray(userAnswersTable.progress_id, progressIds));

      await db
        .delete(userProgressTable)
        .where(inArray(userProgressTable.id, progressIds));
    }

    // 4. 퀴즈 → 질문 → 옵션 삭제
    const questions = await db
      .select({ id: quizQuestionsTable.id })
      .from(quizQuestionsTable)
      .where(inArray(quizQuestionsTable.quiz_id, quizIds));
    const questionIds = questions.map((q) => q.id);

    if (questionIds.length > 0) {
      await db
        .delete(quizOptions)
        .where(inArray(quizOptions.question_id, questionIds));
    }

    if (quizIds.length > 0) {
      await db
        .delete(quizQuestionsTable)
        .where(inArray(quizQuestionsTable.quiz_id, quizIds));

      await db.delete(quizzesTable).where(inArray(quizzesTable.id, quizIds));
    }

    // 5. 레슨 삭제
    if (lessonIds.length > 0) {
      await db
        .delete(chapterVideosTable)
        .where(inArray(chapterVideosTable.id, lessonIds));
    }

    // 6. 챕터 삭제
    if (chapterIds.length > 0) {
      await db
        .delete(courseChapterTable)
        .where(inArray(courseChapterTable.id, chapterIds));
    }

    // 7. 코스 삭제
    await db.delete(coursesTable).where(eq(coursesTable.id, courseId));

    return NextResponse.json(
      { message: "✅ Course and all related data deleted successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting course:", error);
    return NextResponse.json(
      { error: "❌ Failed to delete course." },
      { status: 500 }
    );
  }
}
