import { db } from "@/lib/db";
import { usersTable, userProgressTable } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    const { userEmail, lessonId } = await req.json();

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

    console.log(progress);
    console.log(progress.length);

    if (progress.length >= 0) {
      console.log("hit");
      return new Response(
        JSON.stringify({ resumeFrom: progress[0].last_watched_seconds }),
        { status: 200 }
      );
    }
    return Response.json("Progress not found.", { status: 200 });
  } catch (error) {
    console.error("Error processing the request:", error);

    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
    });
  }
}
