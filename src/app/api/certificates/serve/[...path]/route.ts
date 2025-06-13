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
