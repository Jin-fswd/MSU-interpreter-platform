import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  courseChapterTable,
  chapterVideosTable,
  quizzesTable,
  quizQuestionsTable,
  quizOptions,
  userProgressTable,
} from "@/db/schema";
import { eq } from "drizzle-orm";

type QuizOptionInput = {
  id?: number;
  text: string;
  imgUrl?: string | null;
  isCorrect: boolean;
};

type QuizQuestionInput = {
  id?: number;
  title: string;
  question_type: string;
  options: QuizOptionInput[];
};

type LessonInput = {
  id?: number;
  title: string;
  videoUrl: string;
  duration?: number;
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

    for (const [chapterIndex, chapter] of chapters.entries()) {
      let chapterId = chapter.id;

      if (chapterId) {
        await db
          .update(courseChapterTable)
          .set({
            title: chapter.title,
            order: chapter.order ?? chapterIndex + 1,
          })
          .where(eq(courseChapterTable.id, chapterId));
      } else {
        const [newChapter] = await db
          .insert(courseChapterTable)
          .values({
            course_id: courseId,
            title: chapter.title,
            pass_score: 60,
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
          .filter((id: number) => typeof id === "number" && !Number.isNaN(id))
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
        if (typeof lesson.id === "number") {
          const existingLesson = existingLessons.find(
            (l) => l.id === lesson.id
          );
          if (!existingLesson) continue;

          await db
            .update(chapterVideosTable)
            .set({
              title: lesson.title,
              video_link: lesson.videoUrl,
              order: existingLesson.order,
            })
            .where(eq(chapterVideosTable.id, lesson.id));
        } else {
          const newLessonIndex = (chapter.lessons || [])
            .filter((l: LessonInput) => typeof l.id !== "number")
            .indexOf(lesson as LessonInput);

          const nextLessonOrder = existingLessons.length + newLessonIndex + 1;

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

      const quizData = chapter.quizzes?.[0];
      if (!quizData) continue;

      let quizId = quizData.id;
      if (quizId) {
        await db
          .update(quizzesTable)
          .set({ duration: quizData.duration ?? 0 })
          .where(eq(quizzesTable.id, quizId));
      } else {
        const [newQuiz] = await db
          .insert(quizzesTable)
          .values({ chapter_id: chapterId, duration: quizData.duration ?? 0 })
          .returning({ id: quizzesTable.id });
        quizId = newQuiz.id;
      }

      for (const [qIdx, question] of quizData.questions.entries()) {
        let questionId: number;

        if (question.id) {
          const existing = await db
            .select()
            .from(quizQuestionsTable)
            .where(eq(quizQuestionsTable.id, question.id));
          if (existing.length > 0) {
            const existingQ = existing[0];
            if (
              existingQ.question_text !== question.title ||
              existingQ.question_type !== question.question_type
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
          if (typeof option.id === "number") {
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
