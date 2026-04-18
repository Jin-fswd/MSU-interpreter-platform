import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  userProgressTable,
  userAnswersTable,
  usersTable,
  quizQuestionsTable,
  quizzesTable,
  courseChapterTable,
  coursesTable,
} from "@/db/schema";
import { eq, and, desc, isNotNull } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userEmail = searchParams.get("userEmail");

    if (!userEmail) {
      return NextResponse.json(
        { error: "userEmail is required" },
        { status: 400 }
      );
    }

    // 사용자 찾기
    const user = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, userEmail))
      .limit(1);

    if (!user[0]) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 퀴즈 진행 기록 가져오기
    const quizProgress = await db
      .select({
        id: userProgressTable.id,
        quiz_id: userProgressTable.quiz_id,
        score: userProgressTable.score,
        passed: userProgressTable.passed,
        completed_at: userProgressTable.completed_at,
      })
      .from(userProgressTable)
      .where(
        and(
          eq(userProgressTable.user_id, user[0].id),
          isNotNull(userProgressTable.quiz_id)
        )
      )
      .orderBy(desc(userProgressTable.completed_at));

    if (quizProgress.length === 0) {
      return NextResponse.json({ quizResults: [] });
    }

    // 각 퀴즈 결과에 대한 상세 정보 가져오기
    const detailedResults = await Promise.all(
      quizProgress.map(async (progress) => {
        // 퀴즈 정보
        const quizInfo = await db
          .select({
            quiz_id: quizzesTable.id,
            chapter_id: quizzesTable.chapter_id,
            title: quizzesTable.title,
            duration: quizzesTable.duration,
            chapter_title: courseChapterTable.title,
            course_title: coursesTable.title,
            course_id: coursesTable.id,
          })
          .from(quizzesTable)
          .innerJoin(
            courseChapterTable,
            eq(quizzesTable.chapter_id, courseChapterTable.id)
          )
          .innerJoin(
            coursesTable,
            eq(courseChapterTable.course_id, coursesTable.id)
          )
          .where(eq(quizzesTable.id, progress.quiz_id!))
          .limit(1);

        // 사용자 답변들
        const userAnswers = await db
          .select({
            question_id: userAnswersTable.question_id,
            user_answer: userAnswersTable.user_answer,
            is_correct: userAnswersTable.is_correct,
            question_text: quizQuestionsTable.question_text,
            question_type: quizQuestionsTable.question_type,
            question_order: quizQuestionsTable.order,
          })
          .from(userAnswersTable)
          .innerJoin(
            quizQuestionsTable,
            eq(userAnswersTable.question_id, quizQuestionsTable.id)
          )
          .where(eq(userAnswersTable.progress_id, progress.id))
          .orderBy(quizQuestionsTable.order);

        // 전체 퀴즈 문제 수 계산
        const totalQuestions = await db
          .select()
          .from(quizQuestionsTable)
          .where(eq(quizQuestionsTable.quiz_id, progress.quiz_id!));

        return {
          progress_id: progress.id,
          quiz_id: progress.quiz_id,
          score: progress.score,
          total_questions: totalQuestions.length,
          passed: progress.passed,
          completed_at: progress.completed_at,
          quiz_info: quizInfo[0],
          user_answers: userAnswers,
        };
      })
    );

    return NextResponse.json({ quizResults: detailedResults });
  } catch (error) {
    console.error("Error fetching quiz results:", error);
    return NextResponse.json(
      { error: "Failed to fetch quiz results" },
      { status: 500 }
    );
  }
}
