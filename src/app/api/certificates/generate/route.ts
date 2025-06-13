import { NextRequest, NextResponse } from "next/server";
import {
  checkCertificateEligibility,
  issueCertificate,
} from "@/lib/certificate";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { courseId, userEmail, certificateName } = body;

    if (!courseId || !userEmail) {
      return NextResponse.json(
        { error: "courseId and userEmail are required." },
        { status: 400 }
      );
    }

    // certificateName 유효성 검사 (영문, 숫자, 공백만 허용)
    if (certificateName && !/^[a-zA-Z0-9\s]+$/.test(certificateName)) {
      return NextResponse.json(
        {
          error:
            "Certificate name can only contain English letters, numbers, and spaces.",
        },
        { status: 400 }
      );
    }

    // 이메일로 사용자 ID 찾기
    const { db } = await import("@/lib/db");
    const { usersTable } = await import("@/db/schema");
    const { eq } = await import("drizzle-orm");

    const user = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, userEmail))
      .limit(1);

    if (!user[0]) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    // 수료증 발급
    const result = await issueCertificate(
      user[0].id,
      parseInt(courseId),
      certificateName
    );

    return NextResponse.json({
      success: true,
      message: "Certificate has been successfully issued.",
      certificateUrl: result.certificateUrl,
      CIN: result.CIN,
      displayName: result.displayName,
    });
  } catch (error) {
    console.error("Certificate generation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "An error occurred while issuing the certificate.",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userEmail = searchParams.get("userEmail");
    const courseId = searchParams.get("courseId");

    if (!userEmail || !courseId) {
      return NextResponse.json(
        { error: "사용자 이메일과 코스 ID가 필요합니다." },
        { status: 400 }
      );
    }

    // 이메일로 사용자 ID 찾기
    const { db } = await import("@/lib/db");
    const { usersTable } = await import("@/db/schema");
    const { eq } = await import("drizzle-orm");

    const user = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, userEmail))
      .limit(1);

    if (!user[0]) {
      return NextResponse.json(
        { error: "사용자를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    // 수료증 발급 자격 체크
    const eligibility = await checkCertificateEligibility(
      user[0].id,
      parseInt(courseId),
      userEmail
    );

    return NextResponse.json(eligibility);
  } catch (error) {
    console.error("Certificate eligibility check error:", error);
    return NextResponse.json(
      { error: "수료증 발급 자격 확인 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
