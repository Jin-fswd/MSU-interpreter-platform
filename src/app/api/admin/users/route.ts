import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  usersTable,
  rolesTable,
  userCoursesTable,
  userCertificatesTable,
  userProgressTable,
  userAnswersTable,
  stripeLogsTable,
  linkedinRecommendationsTable,
} from "@/db/schema";
import { eq, inArray } from "drizzle-orm";

export async function GET() {
  const users = await db
    .select({
      id: usersTable.id,
      username: usersTable.username,
      firstname: usersTable.firstname,
      lastname: usersTable.lastname,
      email: usersTable.email,
      languageSpoken: usersTable.languageSpoken,
      role_id: usersTable.role_id,
      roleName: rolesTable.name,
    })
    .from(usersTable)
    .leftJoin(rolesTable, eq(usersTable.role_id, rolesTable.id));
  return NextResponse.json(users);
}

export async function PATCH(req: Request) {
  const { id, role_id, username, firstname, lastname, email, languageSpoken } =
    await req.json();
  if (!id) {
    return NextResponse.json(
      { error: "id is required" },
      { status: 400 }
    );
  }

  const updatePayload: Partial<typeof usersTable.$inferInsert> = {};
  if (role_id !== undefined) updatePayload.role_id = role_id;
  if (username !== undefined) updatePayload.username = username;
  if (firstname !== undefined) updatePayload.firstname = firstname || null;
  if (lastname !== undefined) updatePayload.lastname = lastname || null;
  if (email !== undefined) updatePayload.email = email;
  if (languageSpoken !== undefined) {
    updatePayload.languageSpoken = languageSpoken || null;
  }

  if (Object.keys(updatePayload).length === 0) {
    return NextResponse.json(
      { error: "No fields provided to update." },
      { status: 400 }
    );
  }

  await db.update(usersTable).set(updatePayload).where(eq(usersTable.id, id));
  return NextResponse.json({ success: true });
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const idParam = searchParams.get("id");
    const userId = Number(idParam);

    if (!idParam || Number.isNaN(userId)) {
      return NextResponse.json(
        { error: "Valid user id is required." },
        { status: 400 }
      );
    }

    await db.transaction(async (tx) => {
      const userCourses = await tx
        .select({ id: userCoursesTable.id })
        .from(userCoursesTable)
        .where(eq(userCoursesTable.user_id, userId));
      const userCourseIds = userCourses.map((row) => row.id);

      const userProgress = await tx
        .select({ id: userProgressTable.id })
        .from(userProgressTable)
        .where(eq(userProgressTable.user_id, userId));
      const userProgressIds = userProgress.map((row) => row.id);

      if (userProgressIds.length > 0) {
        await tx
          .delete(userAnswersTable)
          .where(inArray(userAnswersTable.progress_id, userProgressIds));
      }

      await tx
        .delete(userProgressTable)
        .where(eq(userProgressTable.user_id, userId));

      if (userCourseIds.length > 0) {
        await tx
          .delete(userCertificatesTable)
          .where(inArray(userCertificatesTable.user_course_id, userCourseIds));
      }

      await tx
        .delete(userCoursesTable)
        .where(eq(userCoursesTable.user_id, userId));

      await tx.delete(stripeLogsTable).where(eq(stripeLogsTable.user_id, userId));
      await tx
        .delete(linkedinRecommendationsTable)
        .where(eq(linkedinRecommendationsTable.user_id, userId));

      await tx.delete(usersTable).where(eq(usersTable.id, userId));
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      { error: "Failed to delete user." },
      { status: 500 }
    );
  }
}
