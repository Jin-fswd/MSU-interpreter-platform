import { db } from "@/lib/db";
import { userProgressTable, usersTable } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  const { email, lessonIds, quizIds } = await req.json();

  const userResult = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email));

  const userId = userResult[0]?.id;

  if (!userId) {
    return new Response(JSON.stringify({}), { status: 200 });
  }

  const progressResults = await db
    .select()
    .from(userProgressTable)
    .where(eq(userProgressTable.user_id, userId));

  const progressMap: Record<number, boolean> = {};

  progressResults.forEach((record) => {
    const lessonId = Number(record.lesson_id);
    const quizId = Number(record.quiz_id);
    const targetId = lessonId || quizId;

    if (
      record.passed === 1 &&
      ((record.lesson_id != null && lessonIds.includes(lessonId)) ||
        (record.quiz_id != null && quizIds.includes(quizId)))
    ) {
      progressMap[targetId] = true;
    }
  });

  return new Response(JSON.stringify(progressMap), { status: 200 });
}
