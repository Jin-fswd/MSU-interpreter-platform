import "dotenv/config";
import { db } from "../lib/db";
import {
  coursesTable,
  courseChapterTable,
  quizzesTable,
  quizQuestionsTable,
  quizOptions,
} from "../db/schema";
import { asc, eq } from "drizzle-orm";

async function main() {
  const [exam1] = await db
    .select()
    .from(coursesTable)
    .where(eq(coursesTable.title, "Practice Written Exam #1"));
  const [exam2] = await db
    .select()
    .from(coursesTable)
    .where(eq(coursesTable.title, "Practice Written Exam #2"));

  if (!exam1 || !exam2) {
    throw new Error("Source courses not found");
  }

  const [mergedCourse] = await db
    .insert(coursesTable)
    .values({
      title: "Practice Written Exams #1 + #2",
      description: exam1.description,
      shortDescription: exam1.shortDescription,
      imageUrl: exam1.imageUrl,
      price: exam1.price,
      duration: 150,
      total_enrolled: 0,
      certificate_enabled: exam1.certificate_enabled ?? 0,
      is_active: 1,
    })
    .returning();

  const sourceCourses = [exam1, exam2];
  const copied: Array<Record<string, number>> = [];
  let nextChapterOrder = 1;

  for (const sourceCourse of sourceCourses) {
    const sourceChapters = await db
      .select()
      .from(courseChapterTable)
      .where(eq(courseChapterTable.course_id, sourceCourse.id))
      .orderBy(asc(courseChapterTable.order));

    for (const sourceChapter of sourceChapters) {
      const [newChapter] = await db
        .insert(courseChapterTable)
        .values({
          course_id: mergedCourse.id,
          title: sourceChapter.title,
          pass_score: sourceChapter.pass_score,
          order: nextChapterOrder++,
        })
        .returning();

      const sourceQuizzes = await db
        .select()
        .from(quizzesTable)
        .where(eq(quizzesTable.chapter_id, sourceChapter.id))
        .orderBy(asc(quizzesTable.order));

      for (const sourceQuiz of sourceQuizzes) {
        const [newQuiz] = await db
          .insert(quizzesTable)
          .values({
            chapter_id: newChapter.id,
            title: sourceQuiz.title,
            duration: sourceQuiz.duration,
            order: sourceQuiz.order ?? 1,
          })
          .returning();

        const sourceQuestions = await db
          .select()
          .from(quizQuestionsTable)
          .where(eq(quizQuestionsTable.quiz_id, sourceQuiz.id))
          .orderBy(asc(quizQuestionsTable.order));

        let questionCount = 0;
        let optionCount = 0;

        for (const sourceQuestion of sourceQuestions) {
          const [newQuestion] = await db
            .insert(quizQuestionsTable)
            .values({
              quiz_id: newQuiz.id,
              question_text: sourceQuestion.question_text,
              question_type: sourceQuestion.question_type,
              order: sourceQuestion.order,
            })
            .returning();

          questionCount += 1;

          const sourceOptions = await db
            .select()
            .from(quizOptions)
            .where(eq(quizOptions.question_id, sourceQuestion.id))
            .orderBy(asc(quizOptions.order), asc(quizOptions.id));

          if (sourceOptions.length > 0) {
            await db.insert(quizOptions).values(
              sourceOptions.map((option) => ({
                question_id: newQuestion.id,
                option_text: option.option_text,
                question_imgUrl: option.question_imgUrl,
                is_correct: option.is_correct,
                order: option.order,
              }))
            );
            optionCount += sourceOptions.length;
          }
        }

        copied.push({
          fromCourseId: sourceCourse.id,
          fromChapterId: sourceChapter.id,
          newChapterId: newChapter.id,
          newQuizId: newQuiz.id,
          questions: questionCount,
          options: optionCount,
        });
      }
    }
  }

  console.log(
    JSON.stringify(
      {
        mergedCourseId: mergedCourse.id,
        mergedCourseTitle: mergedCourse.title,
        copied,
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error("Merge failed:", error);
  process.exit(1);
});
