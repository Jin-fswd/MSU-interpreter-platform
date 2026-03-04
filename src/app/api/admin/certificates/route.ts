import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  userCertificatesTable,
  userCoursesTable,
  usersTable,
  coursesTable,
} from "@/db/schema";
import { eq } from "drizzle-orm";
import { reissueCertificateByAdmin } from "@/lib/certificate";

export async function GET() {
  try {
    // Fetch all certificate issuance records with user and course data.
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

    // Combine display name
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
      { error: "Failed to fetch certificate list." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const certificateId = Number(body?.certificateId);
    const certificateName = body?.certificateName as string | undefined;

    if (!certificateId || Number.isNaN(certificateId)) {
      return NextResponse.json(
        { error: "certificateId is required." },
        { status: 400 }
      );
    }

    // Only English letters, numbers, and spaces are allowed.
    if (
      typeof certificateName === "string" &&
      certificateName.trim() &&
      !/^[a-zA-Z0-9\s]+$/.test(certificateName.trim())
    ) {
      return NextResponse.json(
        {
          error:
            "Certificate name can only contain English letters, numbers, and spaces.",
        },
        { status: 400 }
      );
    }

    const result = await reissueCertificateByAdmin(
      certificateId,
      certificateName
    );

    return NextResponse.json({
      success: true,
      message: "Certificate has been successfully reissued.",
      certificateId: result.certificateId,
      CIN: result.CIN,
      certificateUrl: result.certificateUrl,
      displayName: result.displayName,
      issuedDate: result.issuedDate,
      certificateName: result.certificateName,
    });
  } catch (error) {
    console.error("Failed to reissue certificate:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "An error occurred while reissuing the certificate.",
      },
      { status: 500 }
    );
  }
}
