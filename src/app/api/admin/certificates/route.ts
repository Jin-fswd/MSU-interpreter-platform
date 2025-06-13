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
    // 모든 수료증 발급 기록을 사용자 및 코스 정보와 함께 조회
    const certificates = await db
      .select({
        id: userCertificatesTable.id,
        user_course_id: userCertificatesTable.user_course_id,
        CIN: userCertificatesTable.CIN,
        certificate_url: userCertificatesTable.certificate_url,
        issued_date: userCertificatesTable.issued_date,
        createdAt: userCertificatesTable.createdAt,
        certificate_name: userCertificatesTable.certificate_name,
        userName: usersTable.firstname,
        userLastName: usersTable.lastname,
        userEmail: usersTable.email,
        courseName: coursesTable.title,
      })
      .from(userCertificatesTable)
      .innerJoin(
        userCoursesTable,
        eq(userCertificatesTable.user_course_id, userCoursesTable.id)
      )
      .innerJoin(usersTable, eq(userCoursesTable.user_id, usersTable.id))
      .innerJoin(coursesTable, eq(userCoursesTable.course_id, coursesTable.id))
      .orderBy(userCertificatesTable.issued_date);

    // 사용자 이름 조합
    const formattedCertificates = certificates.map((cert) => ({
      ...cert,
      userName:
        cert.certificate_name ||
        `${cert.userName || ""} ${cert.userLastName || ""}`.trim() ||
        "Unknown User",
    }));

    return NextResponse.json(formattedCertificates);
  } catch (error) {
    console.error("Failed to fetch certificates:", error);
    return NextResponse.json(
      { error: "수료증 목록을 가져오는데 실패했습니다." },
      { status: 500 }
    );
  }
}
