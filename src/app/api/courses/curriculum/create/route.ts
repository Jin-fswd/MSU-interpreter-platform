import { db } from "@/lib/db";
import { courseChapterTable, chapterVideosTable } from "@/db/schema";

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

export async function POST(req: Request) {
  try {
    const { courseId, chapters } = await req.json();
    console.log(chapters);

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
