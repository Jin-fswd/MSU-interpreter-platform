import { coursesTable } from "@/db/schema";
import { db } from "@/lib/db";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const courseId = parseInt(body.courseId, 10);

    if (isNaN(courseId)) {
      return NextResponse.json(
        { error: "Invalid course ID." },
        { status: 400 }
      );
    }

    // 소프트 삭제: is_active를 0으로 설정하고 deleted_at 기록
    await db
      .update(coursesTable)
      .set({
        is_active: 0,
        deleted_at: new Date().toISOString(),
      })
      .where(eq(coursesTable.id, courseId));

    return NextResponse.json(
      { message: "✅ Course deactivated successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deactivating course:", error);
    return NextResponse.json(
      { error: "❌ Failed to deactivate course." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const courseId = parseInt(body.courseId, 10);

    if (isNaN(courseId)) {
      return NextResponse.json(
        { error: "Invalid course ID." },
        { status: 400 }
      );
    }

    // 코스 복원: is_active를 1로 설정하고 deleted_at 초기화
    await db
      .update(coursesTable)
      .set({
        is_active: 1,
        deleted_at: null,
      })
      .where(eq(coursesTable.id, courseId));

    return NextResponse.json(
      { message: "✅ Course restored successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error restoring course:", error);
    return NextResponse.json(
      { error: "❌ Failed to restore course." },
      { status: 500 }
    );
  }
}
