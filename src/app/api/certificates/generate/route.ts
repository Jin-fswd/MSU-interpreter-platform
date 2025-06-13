import { NextRequest, NextResponse } from "next/server";
import {
  checkCertificateEligibility,
  issueCertificate,
} from "@/lib/certificate";

export async function POST(request: NextRequest) {
  try {
    const { userId, courseId } = await request.json();

    if (!userId || !courseId) {
      return NextResponse.json(
        { error: "사용자 ID와 코스 ID가 필요합니다." },
        { status: 400 }
      );
    }

    // 수료증 발급
    const result = await issueCertificate(userId, courseId);

    return NextResponse.json({
      success: true,
      message: "수료증이 성공적으로 발급되었습니다.",
      certificateUrl: result.certificateUrl,
      CIN: result.CIN,
    });
  } catch (error) {
    console.error("Certificate generation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "수료증 발급 중 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const courseId = searchParams.get("courseId");

    if (!userId || !courseId) {
      return NextResponse.json(
        { error: "사용자 ID와 코스 ID가 필요합니다." },
        { status: 400 }
      );
    }

    // 수료증 발급 자격 체크
    const eligibility = await checkCertificateEligibility(
      parseInt(userId),
      parseInt(courseId)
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
