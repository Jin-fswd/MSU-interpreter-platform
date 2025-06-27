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
import { eq } from "drizzle-orm";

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

export async function PUT(req: NextRequest) {
  try {
    const { courseId, chapters } = await req.json();

    if (!courseId || !Array.isArray(chapters)) {
      return NextResponse.json(
        { error: "Missing or invalid data" },
        { status: 400 }
      );
    }

    // 1. 기존 챕터들 조회
    const existingChapters = await db
      .select()
      .from(courseChapterTable)
      .where(eq(courseChapterTable.course_id, courseId));

    // 2. 들어오는 챕터 ID들 (숫자만)
    const incomingChapterIds = new Set(
      chapters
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
        const questionsToDelete = await db
          .select()
          .from(quizQuestionsTable)
          .where(eq(quizQuestionsTable.quiz_id, quiz.id));

        for (const question of questionsToDelete) {
          // user_answers 먼저 삭제
          await db
            .delete(userAnswersTable)
            .where(eq(userAnswersTable.question_id, question.id));
          // 그 다음에 quiz_options 삭제
          await db
            .delete(quizOptions)
            .where(eq(quizOptions.question_id, question.id));
        }
        await db
          .delete(quizQuestionsTable)
          .where(eq(quizQuestionsTable.quiz_id, quiz.id));
        await db
          .delete(userProgressTable)
          .where(eq(userProgressTable.quiz_id, quiz.id));
      }
      await db
        .delete(quizzesTable)
        .where(eq(quizzesTable.chapter_id, chapterToDelete.id));

      // 마지막으로 챕터 삭제
      await db
        .delete(courseChapterTable)
        .where(eq(courseChapterTable.id, chapterToDelete.id));
    }

    // 5. 챕터 업데이트/생성 처리
    for (const [chapterIndex, chapter] of chapters.entries()) {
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
              order: lesson.order ?? existingLesson.order,
            })
            .where(eq(chapterVideosTable.id, lesson.id));
        } else {
          const newLessonIndex = (chapter.lessons || [])
            .filter((l: LessonInput) => typeof l.id !== "number")
            .indexOf(lesson as LessonInput);

          const nextLessonOrder =
            lesson.order ?? existingLessons.length + newLessonIndex + 1;

          await db.insert(chapterVideosTable).values({
            chapter_id: chapterId,
            title: lesson.title,
            video_link: lesson.videoUrl,
            duration: lesson.duration ?? 0,
            is_locked: 0,
            order: nextLessonOrder,
          });
        }
      }

      // 기존 퀴즈들 조회
      const existingQuizzes = await db
        .select()
        .from(quizzesTable)
        .where(eq(quizzesTable.chapter_id, chapterId));

      const quizData = chapter.quizzes?.[0];

      if (!quizData) {
        // 퀴즈가 없으면 기존 퀴즈들 모두 삭제
        for (const existingQuiz of existingQuizzes) {
          // 퀴즈와 관련된 모든 데이터 삭제
          const existingQuestions = await db
            .select()
            .from(quizQuestionsTable)
            .where(eq(quizQuestionsTable.quiz_id, existingQuiz.id));

          for (const question of existingQuestions) {
            // user_answers 먼저 삭제
            await db
              .delete(userAnswersTable)
              .where(eq(userAnswersTable.question_id, question.id));
            // 그 다음에 quiz_options 삭제
            await db
              .delete(quizOptions)
              .where(eq(quizOptions.question_id, question.id));
            await db
              .delete(userProgressTable)
              .where(eq(userProgressTable.quiz_id, existingQuiz.id));
          }

          await db
            .delete(quizQuestionsTable)
            .where(eq(quizQuestionsTable.quiz_id, existingQuiz.id));
          await db
            .delete(quizzesTable)
            .where(eq(quizzesTable.id, existingQuiz.id));
        }
        continue;
      }

      let quizId = quizData.id;
      // 문자열 ID는 새로운 퀴즈로 처리
      if (quizId && typeof quizId === "number") {
        // 기존 퀴즈 업데이트
        await db
          .update(quizzesTable)
          .set({
            duration: quizData.duration ?? 0,
            order: quizData.order ?? 1,
          })
          .where(eq(quizzesTable.id, quizId));

        // 다른 기존 퀴즈들 삭제 (하나의 퀴즈만 유지)
        const otherQuizzes = existingQuizzes.filter((q) => q.id !== quizId);
        for (const otherQuiz of otherQuizzes) {
          const questionsToDelete = await db
            .select()
            .from(quizQuestionsTable)
            .where(eq(quizQuestionsTable.quiz_id, otherQuiz.id));

          for (const question of questionsToDelete) {
            // user_answers 먼저 삭제
            await db
              .delete(userAnswersTable)
              .where(eq(userAnswersTable.question_id, question.id));
            // 그 다음에 quiz_options 삭제
            await db
              .delete(quizOptions)
              .where(eq(quizOptions.question_id, question.id));
          }
          await db
            .delete(quizQuestionsTable)
            .where(eq(quizQuestionsTable.quiz_id, otherQuiz.id));
          await db
            .delete(userProgressTable)
            .where(eq(userProgressTable.quiz_id, otherQuiz.id));
          await db
            .delete(quizzesTable)
            .where(eq(quizzesTable.id, otherQuiz.id));
        }
      } else {
        // 모든 기존 퀴즈 삭제 후 새로운 퀴즈 생성
        for (const existingQuiz of existingQuizzes) {
          const questionsToDelete = await db
            .select()
            .from(quizQuestionsTable)
            .where(eq(quizQuestionsTable.quiz_id, existingQuiz.id));

          for (const question of questionsToDelete) {
            // user_answers 먼저 삭제
            await db
              .delete(userAnswersTable)
              .where(eq(userAnswersTable.question_id, question.id));
            // 그 다음에 quiz_options 삭제
            await db
              .delete(quizOptions)
              .where(eq(quizOptions.question_id, question.id));
          }
          await db
            .delete(quizQuestionsTable)
            .where(eq(quizQuestionsTable.quiz_id, existingQuiz.id));
          await db
            .delete(userProgressTable)
            .where(eq(userProgressTable.quiz_id, existingQuiz.id));
          await db
            .delete(quizzesTable)
            .where(eq(quizzesTable.id, existingQuiz.id));
        }

        const [newQuiz] = await db
          .insert(quizzesTable)
          .values({
            chapter_id: chapterId,
            duration: quizData.duration ?? 0,
            order: quizData.order ?? 1,
          })
          .returning({ id: quizzesTable.id });
        quizId = newQuiz.id;
      }

      // 기존 질문들 조회
      const existingQuestions = await db
        .select()
        .from(quizQuestionsTable)
        .where(eq(quizQuestionsTable.quiz_id, quizId));

      // 들어오는 질문 ID들 (숫자만)
      const incomingQuestionIds = new Set(
        quizData.questions
          .map((q: QuizQuestionInput) => q.id)
          .filter((id: number | string | undefined) => typeof id === "number")
      );

      // 삭제할 질문들 찾기
      const questionsToDelete = existingQuestions.filter(
        (question) => !incomingQuestionIds.has(question.id)
      );

      // 불필요한 질문들 삭제
      for (const question of questionsToDelete) {
        // user_answers 먼저 삭제
        await db
          .delete(userAnswersTable)
          .where(eq(userAnswersTable.question_id, question.id));
        // 그 다음에 quiz_options 삭제
        await db
          .delete(quizOptions)
          .where(eq(quizOptions.question_id, question.id));
        // 마지막에 quiz_questions 삭제
        await db
          .delete(quizQuestionsTable)
          .where(eq(quizQuestionsTable.id, question.id));
      }

      for (const [qIdx, question] of quizData.questions.entries()) {
        let questionId: number;

        // 문자열 ID는 새로운 질문으로 처리
        if (question.id && typeof question.id === "number") {
          const existing = existingQuestions.find((q) => q.id === question.id);
          if (existing) {
            if (
              existing.question_text !== question.title ||
              existing.question_type !== question.question_type
            ) {
              await db
                .update(quizQuestionsTable)
                .set({
                  question_text: question.title,
                  question_type: question.question_type,
                  order: qIdx + 1,
                })
                .where(eq(quizQuestionsTable.id, question.id));
            }
            questionId = question.id;
          } else {
            const [newQ] = await db
              .insert(quizQuestionsTable)
              .values({
                quiz_id: quizId,
                question_text: question.title,
                question_type: question.question_type,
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
              question_type: question.question_type,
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
            .map((o: QuizQuestionInput) => o.id)
            .filter((id: number) => typeof id === "number")
        );

        const optionsToDelete = existingOptions.filter(
          (opt) => !incomingOptionIds.has(opt.id)
        );
        for (const opt of optionsToDelete) {
          await db.delete(quizOptions).where(eq(quizOptions.id, opt.id));
        }

        for (const option of question.options) {
          // 문자열 ID나 undefined ID는 새로운 옵션으로 처리
          if (option.id && typeof option.id === "number") {
            const existing = existingOptions.find((o) => o.id === option.id);
            if (existing) {
              await db
                .update(quizOptions)
                .set({
                  option_text: option.text,
                  question_imgUrl: option.imgUrl ?? null,
                  is_correct: option.isCorrect ? 1 : 0,
                })
                .where(eq(quizOptions.id, option.id));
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

    return NextResponse.json({ message: "Curriculum updated successfully" });
  } catch (error) {
    console.error("Error updating curriculum:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
