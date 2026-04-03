import { db } from "@/lib/db";
import { chapterVideosTable, usersTable, userProgressTable } from "@/db/schema";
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

    const lesson = await db
      .select({ id: chapterVideosTable.id })
      .from(chapterVideosTable)
      .where(eq(chapterVideosTable.id, lessonId));

    if (lesson.length === 0) {
      return new Response(
        JSON.stringify({
          error:
            "This lesson no longer exists. Please refresh and reopen the current lesson.",
        }),
        { status: 409 }
      );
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

    const normalizedCurrentTime =
      typeof currentTime === "number" && Number.isFinite(currentTime)
        ? currentTime
        : 0;
    const normalizedPassed = passed === 1 ? 1 : 0;

    if (progress.length <= 0) {
      await db.insert(userProgressTable).values({
        user_id: user[0].id,
        lesson_id: lessonId,
        last_watched_seconds: normalizedCurrentTime,
        passed: normalizedPassed,
      });
    } else {
      const existingProgress = progress[0];
      const nextCurrentTime = Math.max(
        Number(existingProgress.last_watched_seconds ?? 0),
        normalizedCurrentTime
      );
      const nextPassed =
        existingProgress.passed === 1 || normalizedPassed === 1 ? 1 : 0;

      await db
        .update(userProgressTable)
        .set({
          last_watched_seconds: nextCurrentTime,
          passed: nextPassed,
        })
        .where(eq(userProgressTable.id, existingProgress.id));
    }

    return Response.json("Progress saved successfully.", { status: 200 });
  } catch (error) {
    console.error("Error processing the request:", error);

    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
    });
  }
}
