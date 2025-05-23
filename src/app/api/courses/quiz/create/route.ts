import { db } from "@/lib/db";
import {
  courseChapterTable,
  quizzesTable,
  quizQuestionsTable,
  quizOptions,
} from "@/db/schema";

// chapters
// [
//     { title: 'chapter1', lessons: [], quizzes: [ [Object], [Object] ] },
//     { title: 'chapter2', lessons: [], quizzes: [] }
//   ]
// => Course_Chapters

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
//       title: 'What is JS?',
//       question_type: 'multiple_choice',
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

    if (chapters[0].lessons) {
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

        // for (const [lessonIndex, lesson] of chapter.lessons.entries()) {
        //   const isLocked = !(chapterIndex === 0 && lessonIndex === 0);

        //   await db.insert(chapterVideosTable).values({
        //     chapter_id: chapterId,
        //     title: lesson.title,
        //     video_link: lesson.videoUrl,
        //     duration: 0,
        //     is_locked: isLocked ? 1 : 0,
        //   });
        // }
      }

      return new Response(JSON.stringify({ success: true }), {
        status: 200,
      });
    } else {
      console.log("this should not hit here!");
    }
  } catch (error) {
    console.error("Error processing the request:", error);

    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
    });
  }
}
