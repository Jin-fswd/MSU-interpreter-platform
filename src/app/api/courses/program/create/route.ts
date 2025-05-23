import { db } from "@/lib/db";
import {
  courseChapterTable,
  chapterVideosTable,
  quizzesTable,
  quizQuestionsTable,
  quizOptions,
} from "@/db/schema";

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
    const { courseId, chapters } = await req.json();
    for (const [chapterIndex, chapter] of chapters.entries()) {
      const newChapter = await db
        .insert(courseChapterTable)
        .values({
          course_id: courseId,
          title: chapter.title,
          order: chapterIndex + 1,
        })
        .returning();

      const chapterId = newChapter[0].id;

      if (chapters[0].lessons.length < 0) {
        for (const [lessonIndex, lesson] of chapter.lessons.entries()) {
          const isLocked = !(chapterIndex === 0 && lessonIndex === 0);

          await db.insert(chapterVideosTable).values({
            chapter_id: chapterId,
            title: lesson.title,
            video_link: lesson.videoUrl,
            duration: 0,
            is_locked: isLocked ? 1 : 0,
          });
        }

        return new Response(JSON.stringify({ success: true }), {
          status: 200,
        });
      } else {
        console.log(chapters[0].quizzes);
        console.log(chapters[0].quizzes[0].questions);
        console.log(chapters[0].quizzes[0].questions[0].options);
        let questionOrder = 1;

        for (const quiz of chapter.quizzes) {
          const aQuiz = await db
            .insert(quizzesTable)
            .values({
              chapter_id: chapterId,
              pass_score: 0,
              duration: 120,
            })
            .returning();

          for (const question of quiz.questions) {
            console.log("test: ", question);
            const aQuestion = await db
              .insert(quizQuestionsTable)
              .values({
                quiz_id: aQuiz[0].id,
                question_text: question.title,
                question_type: question.question_type,
                order: questionOrder++,
              })
              .returning();

            for (const option of question.options) {
              await db.insert(quizOptions).values({
                question_id: aQuestion[0].id,
                option_text: option.text,
                question_imgUrl: option.imgUrl,
                is_correct: option.isCorrect ? 1 : 0,
              });
            }
          }
        }

        return new Response(JSON.stringify({ success: true }), {
          status: 200,
        });
      }
    }
  } catch (error) {
    console.error("Error processing the request:", error);

    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
    });
  }
}
