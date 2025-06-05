import { NextRequest, NextResponse } from "next/server";
import { getAllCoursesWithPurchaseStatus } from "@/db/queries/courses";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");

  if (!email) {
    return NextResponse.json({ error: "email is required" }, { status: 400 });
  }

  const courses = await getAllCoursesWithPurchaseStatus(email);
  // 구매한 강의만 필터링
  const purchasedCourses = courses.filter((c: any) => c.isPurchased);
  return NextResponse.json(purchasedCourses);
}
