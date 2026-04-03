import { db } from "@/lib/db";
import {
  quizQuestionsTable,
  quizOptions,
  quizzesTable,
  userAnswersTable,
  userProgressTable,
  usersTable,
  courseChapterTable,
} from "@/db/schema";
import { eq, inArray, and, asc } from "drizzle-orm";

function normalizeAnswerValue(value: string) {
  return value.trim().toLowerCase();
}

function getDisplayAnswer(value: unknown) {
  if (Array.isArray(value)) {
    return value
      .filter((entry): entry is string => typeof entry === "string")
      .map((entry) => entry.trim())
      .filter(Boolean)
      .join(", ");
  }

  return typeof value === "string" ? value.trim() : "";
}

function getNormalizedAnswerList(value: unknown) {
  const rawValues = Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === "string")
    : typeof value === "string"
    ? [value]
    : [];

  return Array.from(
    new Set(rawValues.map(normalizeAnswerValue).filter(Boolean))
  ).sort();
}

function areEqualSets(left: string[], right: string[]) {
  return (
    left.length === right.length && left.every((value, index) => value === right[index])
  );
}

export async function POST(req: Request) {
  try {
    const { answers, quizId, userEmail } = await req.json();

    const [quiz] = await db
      .select({
        id: quizzesTable.id,
        chapter_id: quizzesTable.chapter_id,
      })
      .from(quizzesTable)
      .where(eq(quizzesTable.id, Number(quizId)));

    if (!quiz) {
      return new Response(
        JSON.stringify({
          error:
            "This quiz no longer exists. Please refresh and reopen the current quiz.",
        }),
        { status: 409 }
      );
    }

    const questions = await db
      .select()
      .from(quizQuestionsTable)
      .where(eq(quizQuestionsTable.quiz_id, quiz.id))
      .orderBy(asc(quizQuestionsTable.order), asc(quizQuestionsTable.id));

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
      .where(eq(courseChapterTable.id, quiz.chapter_id));

    // 3. 기존 진행상태 확인 (재응시 지원)
    const existingProgress = await db
      .select()
      .from(userProgressTable)
      .where(
        and(
          eq(userProgressTable.user_id, user[0].id),
          eq(userProgressTable.quiz_id, quiz.id)
        )
      );

    let userProgress;

    if (existingProgress.length > 0) {
      // 기존 진행상태가 있으면 업데이트
      userProgress = existingProgress;

      // 기존 답안들 삭제 (재응시)
      await db
        .delete(userAnswersTable)
        .where(eq(userAnswersTable.progress_id, existingProgress[0].id));
    } else {
      // 새로운 진행상태 생성
      userProgress = await db
        .insert(userProgressTable)
        .values({
          user_id: user[0].id,
          quiz_id: quiz.id,
          score: 0,
          passed: 0,
        })
        .returning({ id: userProgressTable.id });
    }

    const correctOptions = await db
      .select()
      .from(quizOptions)
      .where(inArray(quizOptions.question_id, questionIds))
      .orderBy(asc(quizOptions.order), asc(quizOptions.id))
      .then((options) => options.filter((opt) => opt.is_correct === 1));

    let correctCount = 0;
    const details = [];

    for (const q of questions) {
      const userAnswer = answers[q.id];
      const correctOpts = correctOptions.filter(
        (opt) => opt.question_id === q.id
      );
      const displayUserAnswer = getDisplayAnswer(userAnswer);
      const normalizedUserAnswers = getNormalizedAnswerList(userAnswer);
      const displayCorrectAnswers = correctOpts
        .map((opt) => opt.option_text?.trim() ?? "")
        .filter(Boolean);
      const normalizedCorrectAnswers = Array.from(
        new Set(displayCorrectAnswers.map(normalizeAnswerValue).filter(Boolean))
      ).sort();

      if (normalizedUserAnswers.length === 0 || correctOpts.length === 0) {
        // Unanswered (or no correct option configured) counts as incorrect
        await db.insert(userAnswersTable).values({
          progress_id: userProgress[0].id,
          question_id: q.id,
          user_answer: displayUserAnswer,
          is_correct: 0,
        });

        details.push({
          question: q.question_text,
          user_answer: displayUserAnswer,
          correct_answers: displayCorrectAnswers,
          is_correct: 0,
        });
        continue;
      }

      const isCorrect =
        q.question_type === "short_answer"
          ? normalizedCorrectAnswers.includes(normalizedUserAnswers[0] ?? "")
          : areEqualSets(normalizedUserAnswers, normalizedCorrectAnswers);

      await db.insert(userAnswersTable).values({
        progress_id: userProgress[0].id,
        question_id: q.id,
        user_answer: displayUserAnswer,
        is_correct: isCorrect ? 1 : 0,
      });

      if (isCorrect) {
        correctCount++;
      }

      details.push({
        question: q.question_text,
        user_answer: displayUserAnswer,
        correct_answers: displayCorrectAnswers,
        is_correct: isCorrect ? 1 : 0,
      });
    }

    // pass_score is configured as a percentage in the admin UI (e.g. 60%)
    const totalQuestions = questions.length;
    const percentage =
      totalQuestions === 0 ? 0 : (correctCount / totalQuestions) * 100;
    const passed = percentage >= chapter[0].pass_score ? 1 : 0;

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
        total: totalQuestions,
        percentage: Math.round(percentage),
        passScore: chapter[0].pass_score,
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
