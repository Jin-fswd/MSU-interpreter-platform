import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  userCertificatesTable,
  userCoursesTable,
  usersTable,
  coursesTable,
} from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userEmail = searchParams.get("email");

    if (!userEmail) {
      return NextResponse.json(
        { error: "Email is required." },
        { status: 400 }
      );
    }

    // 사용자의 모든 수료증 조회
    const certificates = await db
      .select({
        id: userCertificatesTable.id,
        CIN: userCertificatesTable.CIN,
        certificate_url: userCertificatesTable.certificate_url,
        issued_date: userCertificatesTable.issued_date,
        certificate_name: userCertificatesTable.certificate_name,
        courseName: coursesTable.title,
        courseId: coursesTable.id,
        courseImageUrl: coursesTable.imageUrl,
      })
      .from(userCertificatesTable)
      .innerJoin(
        userCoursesTable,
        eq(userCertificatesTable.user_course_id, userCoursesTable.id)
      )
      .innerJoin(usersTable, eq(userCoursesTable.user_id, usersTable.id))
      .innerJoin(coursesTable, eq(userCoursesTable.course_id, coursesTable.id))
      .where(eq(usersTable.email, userEmail))
      .orderBy(userCertificatesTable.issued_date);

    return NextResponse.json(certificates);
  } catch (error) {
    console.error("Failed to fetch user certificates:", error);
    return NextResponse.json(
      { error: "Failed to fetch certificates." },
      { status: 500 }
    );
  }
}
