import { db } from "@/lib/db";
import {
  courseChapterTable,
  chapterVideosTable,
  quizzesTable,
  quizQuestionsTable,
  quizOptions,
} from "@/db/schema";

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

// [
//     { title: 'chapter 1', lessons: [ [Object], [Object] ], quizzes: [] },
//     { title: 'chapter 2', lessons: [ [Object] ], quizzes: [] }
//   ]

//   lessons [
//     {
//       id: '1747877462848',
//       title: 'lesson1 ',
//       videoUrl: 'https://www.youtube.com/watch?v=yVsQByXNwIY'
//     },
//     {
//       id: '1747877469644',
//       title: 'lesson2',
//       videoUrl: 'https://www.youtube.com/watch?v=yVsQByXNwIY'
//     }
//   ]

// quizzes
// [
//     {
//       id: '1747976399743',
//       title: 'quiz1',
//       question_type: 'multiple_choice',
//       questions: [ [Object] ]
//     },
//     {
//       id: '1747976934512',
//       title: 'What is JS?', //
//       question_type: 'multiple_choice', //
//       questions: [ [Object] ]
//     }
//   ]
// => quizzesTable

// questions
// [
//     {
//       id: '1747976449272-q',
//       question: '',
//       options: [ [Object], [Object] ]
//     }
//   ]
// => quizQuestionsTable

// options
// [
//     {
//       id: '1747976450223',
//       text: 'option1 ',
//       isCorrect: true,
//       imgUrl: 'blob:http://localhost:3000/1d4ac194-1deb-4f63-a75d-2dc1f837c9cf'
//     },
//     {
//       id: '1747976459691',
//       text: 'option2',
//       isCorrect: false,
//       imgUrl: ''
//     }
//   ]
// => quizOptions

export async function POST(req: Request) {
  try {
    const { courseId, chapters, duration } = await req.json();

    for (const [chapterIndex, chapter] of chapters.entries()) {
      const newChapter = await db
        .insert(courseChapterTable)
        .values({
          course_id: courseId,
          title: chapter.title,
          pass_score: chapter.pass_score,
          order: chapterIndex + 1,
        })
        .returning();

      const chapterId = newChapter[0].id;

      if (chapter.lessons && chapter.lessons.length > 0) {
        for (const [lessonIndex, lesson] of chapter.lessons.entries()) {
          const isLocked = !(chapterIndex === 0 && lessonIndex === 0);

          await db.insert(chapterVideosTable).values({
            chapter_id: chapterId,
            title: lesson.title,
            video_link: lesson.videoUrl,
            duration,
            is_locked: isLocked ? 1 : 0,
            order: lesson.order ?? lessonIndex + 1,
          });
        }
      }

      if (chapter.quizzes && chapter.quizzes.length > 0) {
        for (const [quizIndex, quiz] of chapter.quizzes.entries()) {
          let questionOrder = 1;
          const aQuiz = await db
            .insert(quizzesTable)
            .values({
              chapter_id: chapterId,
              title: String(quiz.title ?? "").trim(),
              duration: quiz.duration ?? duration,
              order: quiz.order ?? quizIndex + 1,
            })
            .returning();

          const quiz_id = aQuiz[0].id;

          for (const question of quiz.questions) {
            const aQuestion = await db
              .insert(quizQuestionsTable)
              .values({
                quiz_id,
                question_text: question.title,
                question_type: normalizeQuestionType(question.question_type),
                order: questionOrder++,
              })
              .returning();

            for (const [optionIndex, option] of question.options.entries()) {
              await db.insert(quizOptions).values({
                question_id: aQuestion[0].id,
                option_text: option.text,
                question_imgUrl: option.imgUrl,
                is_correct: option.isCorrect ? 1 : 0,
                order: optionIndex + 1,
              });
            }
          }
        }
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
    });
  } catch (error) {
    console.error("Error processing the request:", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
    });
  }
}
