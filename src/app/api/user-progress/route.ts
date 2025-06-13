import { db } from "@/lib/db";
import {
  userProgressTable,
  usersTable,
  chapterVideosTable,
  courseChapterTable,
  quizzesTable,
} from "@/db/schema";
import { eq, and, inArray } from "drizzle-orm";

export async function POST(req: Request) {
  const { email, lessonIds, quizIds } = await req.json();

  const userResult = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email));

  const userId = userResult[0]?.id;

  if (!userId) {
    return new Response(JSON.stringify({}), { status: 200 });
  }

  const progressResults = await db
    .select()
    .from(userProgressTable)
    .where(eq(userProgressTable.user_id, userId));

  const progressMap: Record<number, boolean> = {};

  progressResults.forEach((record) => {
    const lessonId = Number(record.lesson_id);
    const quizId = Number(record.quiz_id);
    const targetId = lessonId || quizId;

    if (
      record.passed === 1 &&
      ((record.lesson_id != null && lessonIds.includes(lessonId)) ||
        (record.quiz_id != null && quizIds.includes(quizId)))
    ) {
      progressMap[targetId] = true;
    }
  });

  return new Response(JSON.stringify(progressMap), { status: 200 });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const courseId = searchParams.get("courseId");
  const userEmail = searchParams.get("userEmail");

  if (!courseId || !userEmail) {
    return new Response(
      JSON.stringify({ error: "courseId and userEmail are required" }),
      { status: 400 }
    );
  }

  try {
    // 사용자 ID 가져오기
    const userResult = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, userEmail));

    const userId = userResult[0]?.id;

    if (!userId) {
      return new Response(JSON.stringify({ progress: {} }), { status: 200 });
    }

    // 해당 코스의 모든 비디오와 퀴즈 ID 가져오기
    const [videos, quizzes] = await Promise.all([
      db
        .select({ id: chapterVideosTable.id })
        .from(chapterVideosTable)
        .innerJoin(
          courseChapterTable,
          eq(chapterVideosTable.chapter_id, courseChapterTable.id)
        )
        .where(eq(courseChapterTable.course_id, Number(courseId))),
      db
        .select({ id: quizzesTable.id })
        .from(quizzesTable)
        .innerJoin(
          courseChapterTable,
          eq(quizzesTable.chapter_id, courseChapterTable.id)
        )
        .where(eq(courseChapterTable.course_id, Number(courseId))),
    ]);

    const allItemIds = [
      ...videos.map((v) => v.id),
      ...quizzes.map((q) => q.id),
    ];

    if (allItemIds.length === 0) {
      return new Response(JSON.stringify({ progress: {} }), { status: 200 });
    }

    // 사용자 진행 상황 가져오기
    const progressResults = await db
      .select()
      .from(userProgressTable)
      .where(
        and(
          eq(userProgressTable.user_id, userId),
          eq(userProgressTable.passed, 1)
        )
      );

    const progressMap: Record<number, boolean> = {};

    progressResults.forEach((record) => {
      const lessonId = Number(record.lesson_id);
      const quizId = Number(record.quiz_id);
      const targetId = lessonId || quizId;

      if (allItemIds.includes(targetId)) {
        progressMap[targetId] = true;
      }
    });

    return new Response(JSON.stringify({ progress: progressMap }), {
      status: 200,
    });
  } catch (error) {
    console.error("Error fetching user progress:", error);
    return new Response(
      JSON.stringify({ error: "Failed to fetch user progress" }),
      { status: 500 }
    );
  }
}
