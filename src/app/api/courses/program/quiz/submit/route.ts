import { db } from "@/lib/db";
import {
  quizQuestionsTable,
  quizOptions,
  userAnswersTable,
  userProgressTable,
  usersTable,
  courseChapterTable,
} from "@/db/schema";
import { eq, inArray } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    const { answers, quizId, userEmail, chapterId } = await req.json();

    const questions = await db
      .select()
      .from(quizQuestionsTable)
      .where(eq(quizQuestionsTable.quiz_id, quizId));

    const questionIds = questions.map((q) => q.id);

    // 초기 userProgress 테이블 생성.
    // 1. user 찾기
    const user = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, userEmail));

    // 2. 챕터 찾기

    const chapter = await db
      .select()
      .from(courseChapterTable)
      .where(eq(courseChapterTable.id, chapterId));

    // 3. userProgress 테이블에 생성
    const userProgress = await db
      .insert(userProgressTable)
      .values({
        user_id: user[0].id,
        quiz_id: quizId,
        score: 0,
        passed: 0,
      })
      .returning({ id: userProgressTable.id });

    const correctOptions = await db
      .select()
      .from(quizOptions)
      .where(inArray(quizOptions.question_id, questionIds))
      .then((options) => options.filter((opt) => opt.is_correct === 1));

    let correctCount = 0;
    const details = [];

    for (const q of questions) {
      const userAnswer = answers[q.id];
      const correctOpts = correctOptions.filter(
        (opt) => opt.question_id === q.id
      );

      if (!userAnswer || correctOpts.length === 0) continue;

      const correctAnswers = correctOpts.map((opt) =>
        opt.option_text?.trim().toLowerCase()
      );

      const normalizedUserAnswer = userAnswer.trim().toLowerCase();
      const isCorrect = correctAnswers.includes(normalizedUserAnswer);

      await db.insert(userAnswersTable).values({
        progress_id: userProgress[0].id,
        question_id: q.id,
        user_answer: userAnswer,
        is_correct: isCorrect ? 1 : 0,
      });

      if (isCorrect) {
        correctCount++;
      }

      details.push({
        question: q.question_text,
        user_answer: userAnswer,
        correct_answers: correctAnswers,
        is_correct: isCorrect ? 1 : 0,
      });
    }

    const passed = correctCount >= chapter[0].pass_score ? 1 : 0;

    await db
      .update(userProgressTable)
      .set({
        score: correctCount,
        passed,
      })
      .where(eq(userProgressTable.id, userProgress[0].id));

    return new Response(
      JSON.stringify({
        score: correctCount,
        passed,
        details,
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Error processing the request:", error);

    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
    });
  }
}
