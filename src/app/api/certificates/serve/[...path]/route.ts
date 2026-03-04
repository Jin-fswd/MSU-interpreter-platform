import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const resolvedParams = await params;
    const filePath = resolvedParams.path.join("/");

    // 보안을 위해 파일명 검증
    if (!filePath.endsWith(".pdf") || filePath.includes("..")) {
      return NextResponse.json({ error: "Invalid file path" }, { status: 400 });
    }

    // GCS URL인지 확인 (certificate_URL이 https://storage.googleapis.com/으로 시작하는 경우)
    // 이 경우는 직접 리다이렉트로 처리
    const bucketName =
      process.env.GOOGLE_CLOUD_STORAGE_BUCKET || "utip_gcs_test";
    const gcsUrl = `https://storage.googleapis.com/${bucketName}/certificates/${filePath}`;

    // GCS에서 파일 존재 여부 확인
    try {
      const response = await fetch(gcsUrl, { method: "HEAD" });
      if (response.ok) {
        // GCS에 파일이 존재하면 리다이렉트
        return NextResponse.redirect(gcsUrl);
      }
    } catch (gcsError) {
      console.log("GCS file check failed, trying local:", gcsError);
    }

    // GCS에 파일이 없으면 로컬 파일 시도
    const fullPath = path.join(
      process.cwd(),
      "public",
      "certificates",
      filePath
    );

    try {
      // 파일 존재 여부 확인
      await fs.access(fullPath);

      // 파일 읽기
      const fileBuffer = await fs.readFile(fullPath);

      // PDF 파일로 응답
      return new NextResponse(fileBuffer, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="${path.basename(
            filePath
          )}"`,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch (fileError) {
      console.error("Certificate file not found:", fullPath, fileError);
      return NextResponse.json(
        { error: "Certificate file not found" },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error("Certificate serve error:", error);
    return NextResponse.json(
      { error: "Failed to serve certificate" },
      { status: 500 }
    );
  }
}
