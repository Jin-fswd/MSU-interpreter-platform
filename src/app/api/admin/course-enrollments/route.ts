import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { userCoursesTable, usersTable, coursesTable } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");

    if (!courseId) {
      return NextResponse.json(
        { error: "Course ID is required" },
        { status: 400 }
      );
    }

    // 해당 코스에 등록된 사용자들 조회
    const enrollments = await db
      .select({
        id: userCoursesTable.id,
        userId: usersTable.id,
        username: usersTable.username,
        firstname: usersTable.firstname,
        lastname: usersTable.lastname,
        email: usersTable.email,
        languageSpoken: usersTable.languageSpoken,
        courseTitle: coursesTable.title,
      })
      .from(userCoursesTable)
      .innerJoin(usersTable, eq(userCoursesTable.user_id, usersTable.id))
      .innerJoin(coursesTable, eq(userCoursesTable.course_id, coursesTable.id))
      .where(eq(userCoursesTable.course_id, parseInt(courseId)));

    return NextResponse.json(enrollments);
  } catch (error) {
    console.error("Error fetching course enrollments:", error);
    return NextResponse.json(
      { error: "Failed to fetch course enrollments" },
      { status: 500 }
    );
  }
}

// 회원을 코스에 추가
export async function POST(request: NextRequest) {
  try {
    const { courseId, userId } = await request.json();

    if (!courseId || !userId) {
      return NextResponse.json(
        { error: "Course ID and User ID are required" },
        { status: 400 }
      );
    }

    // 이미 등록된 회원인지 확인
    const existingEnrollment = await db
      .select()
      .from(userCoursesTable)
      .where(
        and(
          eq(userCoursesTable.course_id, courseId),
          eq(userCoursesTable.user_id, userId)
        )
      );

    if (existingEnrollment.length > 0) {
      return NextResponse.json(
        { error: "User is already enrolled in this course" },
        { status: 400 }
      );
    }

    // 사용자가 존재하는지 확인
    const user = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, userId));

    if (user.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 코스가 존재하는지 확인
    const course = await db
      .select()
      .from(coursesTable)
      .where(eq(coursesTable.id, courseId));

    if (course.length === 0) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // 회원을 코스에 등록
    await db.insert(userCoursesTable).values({
      user_id: userId,
      course_id: courseId,
    });

    // 코스의 total_enrolled 업데이트
    await db
      .update(coursesTable)
      .set({
        total_enrolled: course[0].total_enrolled + 1,
      })
      .where(eq(coursesTable.id, courseId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error adding user to course:", error);
    return NextResponse.json(
      { error: "Failed to add user to course" },
      { status: 500 }
    );
  }
}

// 회원을 코스에서 제거 (ban)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const enrollmentId = searchParams.get("enrollmentId");

    if (!enrollmentId) {
      return NextResponse.json(
        { error: "Enrollment ID is required" },
        { status: 400 }
      );
    }

    // 등록 정보 조회
    const enrollment = await db
      .select({
        id: userCoursesTable.id,
        courseId: userCoursesTable.course_id,
        userId: userCoursesTable.user_id,
      })
      .from(userCoursesTable)
      .where(eq(userCoursesTable.id, parseInt(enrollmentId)));

    if (enrollment.length === 0) {
      return NextResponse.json(
        { error: "Enrollment not found" },
        { status: 404 }
      );
    }

    const { courseId } = enrollment[0];

    // 코스 정보 조회
    const course = await db
      .select()
      .from(coursesTable)
      .where(eq(coursesTable.id, courseId));

    if (course.length === 0) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // 등록 정보 삭제
    await db
      .delete(userCoursesTable)
      .where(eq(userCoursesTable.id, parseInt(enrollmentId)));

    // 코스의 total_enrolled 업데이트
    await db
      .update(coursesTable)
      .set({
        total_enrolled: Math.max(0, course[0].total_enrolled - 1),
      })
      .where(eq(coursesTable.id, courseId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error removing user from course:", error);
    return NextResponse.json(
      { error: "Failed to remove user from course" },
      { status: 500 }
    );
  }
}
