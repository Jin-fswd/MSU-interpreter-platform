import { db } from "@/lib/db";
import { usersTable, userProgressTable } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    const { userEmail, lessonId, currentTime, passed } = await req.json();

    const user = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, userEmail));

    if (user.length === 0) {
      return new Response("User not found", { status: 404 });
    }

    const progress = await db
      .select()
      .from(userProgressTable)
      .where(
        and(
          eq(userProgressTable.user_id, user[0].id),
          eq(userProgressTable.lesson_id, lessonId)
        )
      );

    if (progress.length <= 0) {
      await db.insert(userProgressTable).values({
        user_id: user[0].id,
        lesson_id: lessonId,
        last_watched_seconds: currentTime,
        passed: passed,
      });
    } else {
      await db
        .update(userProgressTable)
        .set({
          last_watched_seconds: currentTime,
          passed: passed,
        })
        .where(eq(userProgressTable.id, progress[0].id));
    }

    return Response.json("Progress saved successfully.", { status: 200 });
  } catch (error) {
    console.error("Error processing the request:", error);

    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
    });
  }
}
