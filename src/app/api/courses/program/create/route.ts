import { db } from "@/lib/db";
import {
  courseChapterTable,
  chapterVideosTable,
  quizzesTable,
  quizQuestionsTable,
  quizOptions,
} from "@/db/schema";

// TODO:
// 1. 일단, 옵션에 붙은 이미지를 서버에 저장해야됨. 이걸 지금 여기로 퀴즈 데이터 보내기전에 저장 하고 그 패스를 넣어서 보내야 할듯?✅
// 2. 퀴즈같은 경우에는, addCourse 에 있는 duration에서 가지고 와야 할듯. 이것도 다른 폼데이터에 있는 데이터니까 어떻게 처리할지 생각해볼것.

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

      if (chapters[0].lessons.length < 0) {
        for (const [lessonIndex, lesson] of chapter.lessons.entries()) {
          const isLocked = !(chapterIndex === 0 && lessonIndex === 0);

          await db.insert(chapterVideosTable).values({
            chapter_id: chapterId,
            title: lesson.title,
            video_link: lesson.videoUrl,
            duration: duration,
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
              duration: duration,
            })
            .returning();

          for (const question of quiz.questions) {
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
