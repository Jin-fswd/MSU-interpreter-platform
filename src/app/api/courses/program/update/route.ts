import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  courseChapterTable,
  chapterVideosTable,
  quizzesTable,
  quizQuestionsTable,
  quizOptions,
  userProgressTable,
  userAnswersTable,
} from "@/db/schema";
import { eq, inArray } from "drizzle-orm";

type QuizOptionInput = {
  id?: number | string;
  text: string;
  imgUrl?: string | null;
  isCorrect: boolean;
};

type QuizQuestionInput = {
  id?: number | string;
  title: string;
  question_type: string;
  options: QuizOptionInput[];
};

type LessonInput = {
  id?: number | string;
  title: string;
  videoUrl: string;
  duration?: number;
  order?: number;
};

type QuizInput = {
  id?: number | string;
  duration?: number;
  order?: number;
  questions: QuizQuestionInput[];
};

type ChapterInput = {
  id?: number | string;
  title: string;
  order?: number;
  pass_score?: number;
  lessons?: LessonInput[];
  quizzes?: QuizInput[];
};

class ConflictError extends Error {}

function parseExistingId(rawId: number | string | undefined) {
  if (typeof rawId === "number" && Number.isFinite(rawId)) {
    return rawId;
  }

  if (typeof rawId === "string" && /^\d+$/.test(rawId.trim())) {
    return Number.parseInt(rawId, 10);
  }

  return undefined;
}

function normalizeQuestionType(rawType: unknown): "multiple_choice" | "short_answer" {
  const normalized = String(rawType ?? "")
    .trim()
    .toLowerCase();

  if (
    normalized === "single_choice" ||
    normalized === "multiple_choice" ||
    normalized === "true_false" ||
    normalized === "true/false" ||
    normalized === "boolean"
  ) {
    return "multiple_choice";
  }

  return "short_answer";
}

export async function PUT(req: NextRequest) {
  try {
    const { courseId, chapters } = await req.json();

    if (!courseId || !Array.isArray(chapters)) {
      return NextResponse.json(
        { error: "Missing or invalid data" },
        { status: 400 }
      );
    }

    const normalizedChapters: ChapterInput[] = chapters.map(
      (chapter: ChapterInput) => ({
        ...chapter,
        id: parseExistingId(chapter.id) ?? chapter.id,
        lessons: (chapter.lessons || []).map((lesson) => ({
          ...lesson,
          id: parseExistingId(lesson.id) ?? lesson.id,
        })),
        quizzes: (chapter.quizzes || []).map((quiz) => ({
          ...quiz,
          id: parseExistingId(quiz.id) ?? quiz.id,
          questions: quiz.questions.map((question) => ({
            ...question,
            id: parseExistingId(question.id) ?? question.id,
            options: question.options.map((option) => ({
              ...option,
              id: parseExistingId(option.id) ?? option.id,
            })),
          })),
        })),
      })
    );

    const deleteQuizWithRelations = async (quizId: number) => {
      const questionsToDelete = await db
        .select()
        .from(quizQuestionsTable)
        .where(eq(quizQuestionsTable.quiz_id, quizId));

      for (const question of questionsToDelete) {
        await db
          .delete(userAnswersTable)
          .where(eq(userAnswersTable.question_id, question.id));
        await db
          .delete(quizOptions)
          .where(eq(quizOptions.question_id, question.id));
      }

      await db
        .delete(quizQuestionsTable)
        .where(eq(quizQuestionsTable.quiz_id, quizId));
      await db.delete(userProgressTable).where(eq(userProgressTable.quiz_id, quizId));
      await db.delete(quizzesTable).where(eq(quizzesTable.id, quizId));
    };

    // 1. 기존 챕터들 조회
    const existingChapters = await db
      .select()
      .from(courseChapterTable)
      .where(eq(courseChapterTable.course_id, courseId));

    // 2. 들어오는 챕터 ID들 (숫자만)
    const incomingChapterIds = new Set(
      normalizedChapters
        .map((ch: ChapterInput) => ch.id)
        .filter(
          (id: number | string | undefined): id is number =>
            typeof id === "number"
        )
    );

    // 3. 삭제할 챕터들 찾기
    const chaptersToDelete = existingChapters.filter(
      (chapter) => !incomingChapterIds.has(chapter.id)
    );

    for (const chapterToDelete of chaptersToDelete) {
      const [lessonsToDelete, quizzesToDelete] = await Promise.all([
        db
          .select({ id: chapterVideosTable.id })
          .from(chapterVideosTable)
          .where(eq(chapterVideosTable.chapter_id, chapterToDelete.id)),
        db
          .select({ id: quizzesTable.id })
          .from(quizzesTable)
          .where(eq(quizzesTable.chapter_id, chapterToDelete.id)),
      ]);

      const lessonIds = lessonsToDelete.map((lesson) => lesson.id);
      const quizIds = quizzesToDelete.map((quiz) => quiz.id);

      const [lessonProgress, quizProgress] = await Promise.all([
        lessonIds.length > 0
          ? db
              .select({ id: userProgressTable.id })
              .from(userProgressTable)
              .where(inArray(userProgressTable.lesson_id, lessonIds))
              .limit(1)
          : [],
        quizIds.length > 0
          ? db
              .select({ id: userProgressTable.id })
              .from(userProgressTable)
              .where(inArray(userProgressTable.quiz_id, quizIds))
              .limit(1)
          : [],
      ]);

      if (lessonProgress.length > 0 || quizProgress.length > 0) {
        throw new ConflictError(
          `Cannot delete chapter "${chapterToDelete.title}" because learners already have progress in it. Reorder or edit existing content instead of deleting and recreating it.`
        );
      }
    }

    // 4. 불필요한 챕터들과 관련 데이터 삭제
    for (const chapterToDelete of chaptersToDelete) {
      // 챕터의 모든 레슨 삭제
      const lessonsToDelete = await db
        .select()
        .from(chapterVideosTable)
        .where(eq(chapterVideosTable.chapter_id, chapterToDelete.id));

      for (const lesson of lessonsToDelete) {
        await db
          .delete(userProgressTable)
          .where(eq(userProgressTable.lesson_id, lesson.id));
      }
      await db
        .delete(chapterVideosTable)
        .where(eq(chapterVideosTable.chapter_id, chapterToDelete.id));

      // 챕터의 모든 퀴즈 삭제
      const quizzesToDelete = await db
        .select()
        .from(quizzesTable)
        .where(eq(quizzesTable.chapter_id, chapterToDelete.id));

      for (const quiz of quizzesToDelete) {
        await deleteQuizWithRelations(quiz.id);
      }

      // 마지막으로 챕터 삭제
      await db
        .delete(courseChapterTable)
        .where(eq(courseChapterTable.id, chapterToDelete.id));
    }

    // 5. 챕터 업데이트/생성 처리
    for (const [chapterIndex, chapter] of normalizedChapters.entries()) {
      let chapterId = chapter.id;

      // 문자열 ID는 새로운 챕터로 처리
      if (chapterId && typeof chapterId === "number") {
        await db
          .update(courseChapterTable)
          .set({
            title: chapter.title,
            order: chapter.order ?? chapterIndex + 1,
            pass_score: chapter.pass_score ?? 60,
          })
          .where(eq(courseChapterTable.id, chapterId));
      } else {
        const [newChapter] = await db
          .insert(courseChapterTable)
          .values({
            course_id: courseId,
            title: chapter.title,
            pass_score: chapter.pass_score ?? 60,
            order: chapter.order ?? chapterIndex + 1,
          })
          .returning({ id: courseChapterTable.id });
        chapterId = newChapter.id;
      }

      const existingLessons = await db
        .select()
        .from(chapterVideosTable)
        .where(eq(chapterVideosTable.chapter_id, chapterId));

      const incomingLessonIds = new Set(
        (chapter.lessons || [])
          .map((l: LessonInput) => l.id)
          .filter(
            (id: number | string | undefined): id is number =>
              typeof id === "number" && !Number.isNaN(id)
          )
      );

      const lessonsToDelete = existingLessons.filter(
        (lesson) => !incomingLessonIds.has(lesson.id)
      );

      if (lessonsToDelete.length > 0) {
        const lessonIds = lessonsToDelete.map((lesson) => lesson.id);
        const lessonProgress = await db
          .select({ id: userProgressTable.id })
          .from(userProgressTable)
          .where(inArray(userProgressTable.lesson_id, lessonIds))
          .limit(1);

        if (lessonProgress.length > 0) {
          throw new ConflictError(
            `Cannot delete existing lessons from "${chapter.title}" because learners already have progress on them. Reorder or edit the lessons instead of deleting and recreating them.`
          );
        }
      }

      for (const lesson of lessonsToDelete) {
        await db
          .delete(userProgressTable)
          .where(eq(userProgressTable.lesson_id, lesson.id));
        await db
          .delete(chapterVideosTable)
          .where(eq(chapterVideosTable.id, lesson.id));
      }

      for (const lesson of chapter.lessons || []) {
        // 문자열 ID는 새로운 레슨으로 처리
        if (lesson.id && typeof lesson.id === "number") {
          const existingLesson = existingLessons.find(
            (l) => l.id === lesson.id
          );
          if (!existingLesson) continue;

          await db
            .update(chapterVideosTable)
            .set({
              title: lesson.title,
              video_link: lesson.videoUrl,
              order: lesson.order ?? existingLesson.order ?? 1,
            })
            .where(eq(chapterVideosTable.id, lesson.id));
        } else {
          await db.insert(chapterVideosTable).values({
            chapter_id: chapterId,
            title: lesson.title,
            video_link: lesson.videoUrl,
            duration: lesson.duration ?? 0,
            is_locked: 0,
            order: lesson.order ?? existingLessons.length + 1,
          });
        }
      }

      // 기존 퀴즈들 조회 및 동기화 (다수 퀴즈 지원)
      const existingQuizzes = await db
        .select()
        .from(quizzesTable)
        .where(eq(quizzesTable.chapter_id, chapterId));

      const incomingQuizIds = new Set(
        (chapter.quizzes || [])
          .map((q: QuizInput) => q.id)
          .filter(
            (id: number | string | undefined): id is number =>
              typeof id === "number" && !Number.isNaN(id)
          )
      );

      const quizzesToRemove = existingQuizzes.filter(
        (quiz) => !incomingQuizIds.has(quiz.id)
      );

      if (quizzesToRemove.length > 0) {
        const quizIds = quizzesToRemove.map((quiz) => quiz.id);
        const quizProgress = await db
          .select({ id: userProgressTable.id })
          .from(userProgressTable)
          .where(inArray(userProgressTable.quiz_id, quizIds))
          .limit(1);

        if (quizProgress.length > 0) {
          throw new ConflictError(
            `Cannot delete existing quizzes from "${chapter.title}" because learners already have progress on them. Reorder or edit the quizzes instead of deleting and recreating them.`
          );
        }
      }

      for (const quiz of quizzesToRemove) {
        await deleteQuizWithRelations(quiz.id);
      }

      for (const [quizIndex, quizData] of (chapter.quizzes || []).entries()) {
        let quizId: number;
        const incomingQuizId =
          typeof quizData.id === "number" ? quizData.id : undefined;

        if (incomingQuizId) {
          const existingQuiz = existingQuizzes.find((q) => q.id === incomingQuizId);
          if (existingQuiz) {
            await db
              .update(quizzesTable)
              .set({
                duration: quizData.duration ?? existingQuiz.duration ?? 0,
                order: quizData.order ?? quizIndex + 1,
              })
              .where(eq(quizzesTable.id, incomingQuizId));
            quizId = incomingQuizId;
          } else {
            const [newQuiz] = await db
              .insert(quizzesTable)
              .values({
                chapter_id: chapterId,
                duration: quizData.duration ?? 0,
                order: quizData.order ?? quizIndex + 1,
              })
              .returning({ id: quizzesTable.id });
            quizId = newQuiz.id;
          }
        } else {
          const [newQuiz] = await db
            .insert(quizzesTable)
            .values({
              chapter_id: chapterId,
              duration: quizData.duration ?? 0,
              order: quizData.order ?? quizIndex + 1,
            })
            .returning({ id: quizzesTable.id });
          quizId = newQuiz.id;
        }

        const existingQuestions = await db
          .select()
          .from(quizQuestionsTable)
          .where(eq(quizQuestionsTable.quiz_id, quizId));

        const incomingQuestionIds = new Set(
          quizData.questions
            .map((q: QuizQuestionInput) => q.id)
            .filter(
              (id: number | string | undefined): id is number =>
                typeof id === "number" && !Number.isNaN(id)
            )
        );

        const questionsToDelete = existingQuestions.filter(
          (question) => !incomingQuestionIds.has(question.id)
        );

        if (questionsToDelete.length > 0) {
          const quizProgress = await db
            .select({ id: userProgressTable.id })
            .from(userProgressTable)
            .where(eq(userProgressTable.quiz_id, quizId))
            .limit(1);

          if (quizProgress.length > 0) {
            throw new ConflictError(
              `Cannot delete questions from an existing quiz in "${chapter.title}" after learners have already attempted it. Update the existing questions instead of deleting and recreating them.`
            );
          }
        }

        for (const question of questionsToDelete) {
          await db
            .delete(userAnswersTable)
            .where(eq(userAnswersTable.question_id, question.id));
          await db
            .delete(quizOptions)
            .where(eq(quizOptions.question_id, question.id));
          await db
            .delete(quizQuestionsTable)
            .where(eq(quizQuestionsTable.id, question.id));
        }

        for (const [qIdx, question] of quizData.questions.entries()) {
          let questionId: number;
          const incomingQuestionId =
            typeof question.id === "number" ? question.id : undefined;

          if (incomingQuestionId) {
            const existingQuestion = existingQuestions.find(
              (q) => q.id === incomingQuestionId
            );
            if (existingQuestion) {
              await db
                .update(quizQuestionsTable)
                .set({
                  question_text: question.title,
                  question_type: normalizeQuestionType(question.question_type),
                  order: qIdx + 1,
                })
                .where(eq(quizQuestionsTable.id, incomingQuestionId));
              questionId = incomingQuestionId;
            } else {
              const [newQ] = await db
                .insert(quizQuestionsTable)
                .values({
                  quiz_id: quizId,
                  question_text: question.title,
                  question_type: normalizeQuestionType(question.question_type),
                  order: qIdx + 1,
                })
                .returning({ id: quizQuestionsTable.id });
              questionId = newQ.id;
            }
          } else {
            const [newQ] = await db
              .insert(quizQuestionsTable)
              .values({
                quiz_id: quizId,
                question_text: question.title,
                question_type: normalizeQuestionType(question.question_type),
                order: qIdx + 1,
              })
              .returning({ id: quizQuestionsTable.id });
            questionId = newQ.id;
          }

          const existingOptions = await db
            .select()
            .from(quizOptions)
            .where(eq(quizOptions.question_id, questionId));

          const incomingOptionIds = new Set(
            question.options
              .map((o: QuizOptionInput) => o.id)
              .filter(
                (id: number | string | undefined): id is number =>
                  typeof id === "number" && !Number.isNaN(id)
              )
          );

          const optionsToDelete = existingOptions.filter(
            (opt) => !incomingOptionIds.has(opt.id)
          );
          for (const opt of optionsToDelete) {
            await db.delete(quizOptions).where(eq(quizOptions.id, opt.id));
          }

          for (const option of question.options) {
            const incomingOptionId =
              typeof option.id === "number" ? option.id : undefined;
            if (incomingOptionId) {
              const existingOption = existingOptions.find(
                (o) => o.id === incomingOptionId
              );
              if (existingOption) {
                await db
                  .update(quizOptions)
                  .set({
                    option_text: option.text,
                    question_imgUrl: option.imgUrl ?? null,
                    is_correct: option.isCorrect ? 1 : 0,
                  })
                  .where(eq(quizOptions.id, incomingOptionId));
                continue;
              }
            }

            await db.insert(quizOptions).values({
              question_id: questionId,
              option_text: option.text,
              question_imgUrl: option.imgUrl ?? null,
              is_correct: option.isCorrect ? 1 : 0,
            });
          }
        }
      }
    }

    return NextResponse.json({ message: "Curriculum updated successfully" });
  } catch (error) {
    if (error instanceof ConflictError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }

    console.error("Error updating curriculum:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
