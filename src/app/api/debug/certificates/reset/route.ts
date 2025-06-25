import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { userCertificatesTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import fs from "fs/promises";
import path from "path";
import { Storage } from "@google-cloud/storage";

// GCS Storage 초기화 (lazy initialization)
let storage: Storage | null = null;

function getStorage(): Storage {
  if (!storage) {
    if (
      process.env.GOOGLE_SERVICE_ACCOUNT_KEY &&
      process.env.GOOGLE_SERVICE_ACCOUNT_KEY.trim() !== ""
    ) {
      const serviceAccountKey = JSON.parse(
        process.env.GOOGLE_SERVICE_ACCOUNT_KEY
      );
      storage = new Storage({
        projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
        credentials: serviceAccountKey,
      });
    } else if (
      process.env.GOOGLE_APPLICATION_CREDENTIALS &&
      process.env.GOOGLE_APPLICATION_CREDENTIALS.trim() !== ""
    ) {
      storage = new Storage({
        projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
        keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
      });
    } else {
      throw new Error(
        "Google Cloud Storage credentials not found for certificate deletion"
      );
    }
  }
  return storage;
}

async function deleteCertificateFile(certificateUrl: string) {
  try {
    if (certificateUrl.startsWith("https://storage.googleapis.com/")) {
      // GCS 파일 삭제
      try {
        const storageInstance = getStorage();

        // URL에서 파일 경로 추출
        const urlParts = certificateUrl.split("/");
        const bucketName = urlParts[3]; // storage.googleapis.com/BUCKET_NAME/...
        const filePath = urlParts.slice(4).join("/"); // certificates/certificate_XXX.pdf

        const bucket = storageInstance.bucket(bucketName);
        const file = bucket.file(filePath);

        await file.delete();
        console.log("Deleted GCS certificate file:", certificateUrl);
      } catch (storageError) {
        console.warn(
          "Cannot delete GCS file, storage not available:",
          storageError
        );
      }
    } else {
      // 로컬 파일 삭제
      const filePath = path.join(process.cwd(), "public", certificateUrl);
      await fs.unlink(filePath);
      console.log("Deleted local certificate file:", filePath);
    }
  } catch (error) {
    console.log("Could not delete certificate file:", certificateUrl, error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // 특정 사용자의 수료증만 삭제 (테스트용)
    const { searchParams } = new URL(request.url);
    const userCourseId = searchParams.get("userCourseId");

    if (userCourseId) {
      // 특정 수료증 삭제
      const certificates = await db
        .select()
        .from(userCertificatesTable)
        .where(
          eq(userCertificatesTable.user_course_id, parseInt(userCourseId))
        );

      // 파일 삭제 (GCS 및 로컬 지원)
      for (const cert of certificates) {
        if (cert.certificate_url) {
          await deleteCertificateFile(cert.certificate_url);
        }
      }

      // DB에서 삭제
      await db
        .delete(userCertificatesTable)
        .where(
          eq(userCertificatesTable.user_course_id, parseInt(userCourseId))
        );

      return NextResponse.json({
        success: true,
        message: `Deleted certificates for user_course_id: ${userCourseId}`,
        deletedCount: certificates.length,
      });
    } else {
      // 모든 수료증 삭제 (개발용)
      const allCertificates = await db.select().from(userCertificatesTable);

      // 모든 파일 삭제 (GCS 및 로컬 지원)
      for (const cert of allCertificates) {
        if (cert.certificate_url) {
          await deleteCertificateFile(cert.certificate_url);
        }
      }

      // DB에서 모든 수료증 삭제
      await db.delete(userCertificatesTable);

      return NextResponse.json({
        success: true,
        message: "All certificates deleted",
        deletedCount: allCertificates.length,
      });
    }
  } catch (error) {
    console.error("Certificate reset error:", error);
    return NextResponse.json(
      { error: "Failed to reset certificates" },
      { status: 500 }
    );
  }
}
