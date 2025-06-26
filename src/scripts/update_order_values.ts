import { db } from "@/lib/db";
import {
  chapterVideosTable,
  quizzesTable,
  courseChapterTable,
} from "@/db/schema";
import { eq, isNull, or, and } from "drizzle-orm";

async function updateOrderValues() {
  console.log("기존 데이터의 order 값을 업데이트합니다...");

  try {
    // 1. 모든 챕터 가져오기
    const chapters = await db.select().from(courseChapterTable);

    for (const chapter of chapters) {
      console.log(`챕터 ${chapter.id} (${chapter.title}) 처리 중...`);

      // 2. 챕터의 lessons 중 order가 null인 것들 업데이트
      const lessonsWithoutOrder = await db
        .select()
        .from(chapterVideosTable)
        .where(
          and(
            eq(chapterVideosTable.chapter_id, chapter.id),
            or(
              isNull(chapterVideosTable.order),
              eq(chapterVideosTable.order, 0)
            )
          )
        );

      if (lessonsWithoutOrder.length > 0) {
        console.log(
          `  - ${lessonsWithoutOrder.length}개의 레슨 order 값 업데이트`
        );
        for (let i = 0; i < lessonsWithoutOrder.length; i++) {
          await db
            .update(chapterVideosTable)
            .set({ order: i + 1 })
            .where(eq(chapterVideosTable.id, lessonsWithoutOrder[i].id));
        }
      }

      // 3. 챕터의 quizzes 중 order가 null인 것들 업데이트
      const quizzesWithoutOrder = await db
        .select()
        .from(quizzesTable)
        .where(
          and(
            eq(quizzesTable.chapter_id, chapter.id),
            or(isNull(quizzesTable.order), eq(quizzesTable.order, 0))
          )
        );

      if (quizzesWithoutOrder.length > 0) {
        console.log(
          `  - ${quizzesWithoutOrder.length}개의 퀴즈 order 값 업데이트`
        );
        const lessonCount = await db
          .select()
          .from(chapterVideosTable)
          .where(eq(chapterVideosTable.chapter_id, chapter.id));

        for (let i = 0; i < quizzesWithoutOrder.length; i++) {
          await db
            .update(quizzesTable)
            .set({ order: lessonCount.length + i + 1 })
            .where(eq(quizzesTable.id, quizzesWithoutOrder[i].id));
        }
      }
    }

    console.log("✅ order 값 업데이트 완료!");
  } catch (error) {
    console.error("❌ order 값 업데이트 중 오류 발생:", error);
  }
}

// 스크립트 실행
updateOrderValues();
