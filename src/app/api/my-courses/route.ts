import { NextRequest, NextResponse } from "next/server";
import { getAllCoursesWithPurchaseStatus } from "@/db/queries/courses";
import type { Course } from "@/db/schema";

// isPurchased 필드를 포함하는 타입 정의
interface CourseWithStatus extends Course {
  isPurchased?: boolean;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");

  if (!email) {
    return NextResponse.json({ error: "email is required" }, { status: 400 });
  }

  const courses = (await getAllCoursesWithPurchaseStatus(
    email
  )) as CourseWithStatus[];
  // 구매한 강의만 필터링
  const purchasedCourses = courses.filter((c) => c.isPurchased);
  return NextResponse.json(purchasedCourses);
}
