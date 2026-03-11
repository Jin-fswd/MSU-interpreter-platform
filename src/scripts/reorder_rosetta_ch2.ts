import "dotenv/config";
import { db } from "../lib/db";
import { chapterVideosTable, quizzesTable } from "../db/schema";
import { and, eq } from "drizzle-orm";

async function main() {
  const chapterId = 18;

  const lessons = await db
    .select({ id: chapterVideosTable.id, title: chapterVideosTable.title })
    .from(chapterVideosTable)
    .where(eq(chapterVideosTable.chapter_id, chapterId));

  const targetOrderByTitle: Record<string, number> = {
    "2.1.1 5 Interpreting Skills - Listening": 1,
    "2.1.2 5 Interpreting Skills - Understanding": 2,
    "2.1.3 5 Interpreting Skills - Remembering": 3,
    "Interpreting Skills Practice #1": 4,
    "Interpreting Skills Practice #2": 6,
    "2.1.4 5 Interpreting Skills - Note Taking": 8,
    "2.1.5 5 Interpreting Skills - Delivering": 9,
    "2.1.6 5 Interpreting Skills - Consecutive vs Simultaneous": 10,
    "2.2.1 3 Interpreter's Tools": 11,
    "2.2.2 3 Interpreter's Tools - Repetition": 12,
    "2.2.3 3 Interpreter's Tools - Clarification": 13,
    "2.2.4 3 Interpreter's Tools - Asking for Shorter Segments": 14,
    "2.2.5 Rules of Using 3 Interpreter's Tools (1)": 15,
    "2.2.6 Rules of Using 3 Interpreter's Tools (2)": 16,
    "2.3.1 Maintaining the register": 17,
    "2.3.2 Circumlocution (Picture Word)": 18,
    "2.3.3 Nato Phonetic Alphabet": 19,
  };

  for (const lesson of lessons) {
    const nextOrder = targetOrderByTitle[lesson.title];
    if (!nextOrder) continue;
    await db
      .update(chapterVideosTable)
      .set({ order: nextOrder })
      .where(eq(chapterVideosTable.id, lesson.id));
  }

  // Place quiz items after each practice audio and the chapter final at the end.
  await db
    .update(quizzesTable)
    .set({ order: 5 })
    .where(and(eq(quizzesTable.id, 19), eq(quizzesTable.chapter_id, chapterId)));
  await db
    .update(quizzesTable)
    .set({ order: 7 })
    .where(and(eq(quizzesTable.id, 20), eq(quizzesTable.chapter_id, chapterId)));
  await db
    .update(quizzesTable)
    .set({ order: 20 })
    .where(and(eq(quizzesTable.id, 21), eq(quizzesTable.chapter_id, chapterId)));

  console.log(
    JSON.stringify(
      {
        reordered: true,
        chapterId,
        quizOrders: [
          { id: 19, order: 5 },
          { id: 20, order: 7 },
          { id: 21, order: 20 },
        ],
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error("Reorder failed:", error);
  process.exit(1);
});
