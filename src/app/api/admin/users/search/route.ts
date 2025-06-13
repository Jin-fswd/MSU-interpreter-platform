import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { usersTable, userCoursesTable } from "@/db/schema";
import { like, eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";
    const courseId = searchParams.get("courseId");
    const excludeEnrolled = searchParams.get("excludeEnrolled") === "true";

    let whereCondition;

    // 검색어가 있으면 이름, 사용자명, 이메일에서 검색
    if (query) {
      whereCondition = like(usersTable.username, `%${query}%`);
    }

    // 기본 사용자 조회
    let users = await db
      .select({
        id: usersTable.id,
        username: usersTable.username,
        firstname: usersTable.firstname,
        lastname: usersTable.lastname,
        email: usersTable.email,
        languageSpoken: usersTable.languageSpoken,
      })
      .from(usersTable)
      .where(whereCondition)
      .limit(50); // 최대 50명까지만 반환

    // 특정 코스에 이미 등록된 사용자들을 제외하고 싶은 경우
    if (excludeEnrolled && courseId) {
      const enrolledUsers = await db
        .select({ userId: userCoursesTable.user_id })
        .from(userCoursesTable)
        .where(eq(userCoursesTable.course_id, parseInt(courseId)));

      const enrolledUserIds = enrolledUsers.map((u) => u.userId);

      if (enrolledUserIds.length > 0) {
        users = users.filter((user) => !enrolledUserIds.includes(user.id));
      }
    }

    return NextResponse.json(users);
  } catch (error) {
    console.error("Error searching users:", error);
    return NextResponse.json(
      { error: "Failed to search users" },
      { status: 500 }
    );
  }
}
