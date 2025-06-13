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
    // 모든 수료증 발급 기록 조회
    const certificates = await db.select().from(userCertificatesTable);

    console.log("All certificates in database:", certificates);

    // 상세 정보와 함께 조회
    const detailedCertificates = await db
      .select({
        id: userCertificatesTable.id,
        user_course_id: userCertificatesTable.user_course_id,
        CIN: userCertificatesTable.CIN,
        certificate_url: userCertificatesTable.certificate_url,
        issued_date: userCertificatesTable.issued_date,
        createdAt: userCertificatesTable.createdAt,
        userId: usersTable.id,
        userEmail: usersTable.email,
        firstName: usersTable.firstname,
        lastName: usersTable.lastname,
        courseId: coursesTable.id,
        courseName: coursesTable.title,
      })
      .from(userCertificatesTable)
      .innerJoin(
        userCoursesTable,
        eq(userCertificatesTable.user_course_id, userCoursesTable.id)
      )
      .innerJoin(usersTable, eq(userCoursesTable.user_id, usersTable.id))
      .innerJoin(coursesTable, eq(userCoursesTable.course_id, coursesTable.id));

    console.log("Detailed certificates:", detailedCertificates);

    return NextResponse.json({
      totalCertificates: certificates.length,
      certificates: certificates,
      detailedCertificates: detailedCertificates,
    });
  } catch (error) {
    console.error("Debug certificates error:", error);
    return NextResponse.json(
      { error: "Failed to fetch debug certificates" },
      { status: 500 }
    );
  }
}
