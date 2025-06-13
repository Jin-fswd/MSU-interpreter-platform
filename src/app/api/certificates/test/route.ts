import { NextResponse } from "next/server";
import { generateTestCertificatePDF } from "@/lib/pdf-generator";

export async function GET() {
  try {
    const certificateUrl = await generateTestCertificatePDF();

    return NextResponse.json({
      success: true,
      message: "테스트 수료증이 생성되었습니다.",
      certificateUrl,
    });
  } catch (error) {
    console.error("Test certificate generation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "테스트 수료증 생성 중 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}
