import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import fs from "fs/promises";
import path from "path";
import fontkit from "@pdf-lib/fontkit";
import { Storage } from "@google-cloud/storage";

export interface CertificateData {
  userName: string;
  userEmail: string;
  courseName: string;
  completionDate: string;
  CIN: string;
  fileVersion?: string;
}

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
      throw new Error("Google Cloud Storage credentials not found");
    }
  }
  return storage;
}

export async function generateCertificatePDF(
  data: CertificateData
): Promise<string> {
  try {
    const pdfDoc = await PDFDocument.create();
    pdfDoc.registerFontkit(fontkit);

    // 템플릿 이미지 로드
    const templatePath = path.join(
      process.cwd(),
      "public",
      "templates",
      "certificate-template.png"
    );
    const templateImageBytes = await fs.readFile(templatePath);
    const templateImage = await pdfDoc.embedPng(templateImageBytes);

    const page = pdfDoc.addPage([842, 595]);
    const { width, height } = page.getSize();

    // 템플릿 이미지 그리기
    page.drawImage(templateImage, {
      x: 0,
      y: 0,
      width: width,
      height: height,
    });

    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    // Cinzel Decorative 폰트 로드
    let nameFont;
    try {
      const fontPath = path.join(
        process.cwd(),
        "public",
        "fonts",
        "CinzelDecorative-Regular.ttf"
      );
      const fontBytes = await fs.readFile(fontPath);
      nameFont = await pdfDoc.embedFont(fontBytes);
    } catch (fontError) {
      console.log("Cinzel font loading failed, using fallback:", fontError);
      nameFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    }

    const fontSize = 58;

    // 수료자 이름 추가
    const nameWidth = nameFont.widthOfTextAtSize(data.userName, fontSize);
    page.drawText(data.userName, {
      x: 425 - nameWidth / 2,
      y: 320,
      size: fontSize,
      font: nameFont,
      color: rgb(0.2, 0.2, 0.2),
    });

    // CIN 추가
    page.drawText(data.CIN, {
      x: width - 362,
      y: 38,
      size: 10,
      font: font,
      color: rgb(0.4, 0.4, 0.4),
    });

    // 완료 날짜 추가
    page.drawText(data.completionDate, {
      x: 425,
      y: 172,
      size: 12,
      font: font,
      color: rgb(0.4, 0.4, 0.4),
    });

    // PDF 바이트 생성
    const pdfBytes = await pdfDoc.save();

    // Google Cloud Storage에 업로드
    const versionSuffix = data.fileVersion ? `_${data.fileVersion}` : "";
    const fileName = `certificate_${data.CIN}${versionSuffix}.pdf`;

    try {
      const storageInstance = getStorage();
      const bucketName =
        process.env.GOOGLE_CLOUD_STORAGE_BUCKET || "utip_gcs_test";
      const bucket = storageInstance.bucket(bucketName);

      const file = bucket.file(`certificates/${fileName}`);

      await file.save(pdfBytes, {
        metadata: {
          contentType: "application/pdf",
          cacheControl: "no-store, max-age=0",
        },
      });

      // 공개 URL 반환
      const publicUrl = `https://storage.googleapis.com/${bucketName}/certificates/${fileName}`;
      return publicUrl;
    } catch (gcsError) {
      console.warn(
        "GCS upload failed, falling back to local storage:",
        gcsError
      );

      // GCS 실패 시 로컬 저장 (백업)
      const filePath = path.join(
        process.cwd(),
        "public",
        "certificates",
        fileName
      );

      const certificatesDir = path.join(
        process.cwd(),
        "public",
        "certificates"
      );
      try {
        await fs.access(certificatesDir);
      } catch {
        await fs.mkdir(certificatesDir, { recursive: true });
      }

      await fs.writeFile(filePath, pdfBytes);
      return `/certificates/${fileName}`;
    }
  } catch (error) {
    console.error("PDF generation error:", error);
    throw new Error("수료증 PDF 생성 중 오류가 발생했습니다.");
  }
}

// 위치 조정을 위한 테스트 함수 (개발용)
export async function generateTestCertificatePDF(): Promise<string> {
  try {
    const pdfDoc = await PDFDocument.create();
    pdfDoc.registerFontkit(fontkit);

    // 템플릿 이미지 로드
    const templatePath = path.join(
      process.cwd(),
      "public",
      "templates",
      "certificate-template.png"
    );
    const templateImageBytes = await fs.readFile(templatePath);
    const templateImage = await pdfDoc.embedPng(templateImageBytes);

    const page = pdfDoc.addPage([842, 595]);
    const { width, height } = page.getSize();

    // 템플릿 이미지 그리기
    page.drawImage(templateImage, {
      x: 0,
      y: 0,
      width: width,
      height: height,
    });

    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    // 격자 그리기 (위치 찾기용)
    for (let x = 0; x < width; x += 50) {
      page.drawLine({
        start: { x, y: 0 },
        end: { x, y: height },
        thickness: 0.5,
        color: rgb(0.8, 0.8, 0.8),
      });

      // X 좌표 표시
      if (x % 100 === 0) {
        page.drawText(x.toString(), {
          x: x + 2,
          y: height - 20,
          size: 8,
          font,
          color: rgb(0.5, 0.5, 0.5),
        });
      }
    }

    for (let y = 0; y < height; y += 50) {
      page.drawLine({
        start: { x: 0, y },
        end: { x: width, y },
        thickness: 0.5,
        color: rgb(0.8, 0.8, 0.8),
      });

      // Y 좌표 표시
      if (y % 100 === 0) {
        page.drawText(y.toString(), {
          x: 5,
          y: y + 2,
          size: 8,
          font,
          color: rgb(0.5, 0.5, 0.5),
        });
      }
    }

    // Cinzel Decorative 폰트 로드 (테스트용)
    let testFont;
    try {
      const fontPath = path.join(
        process.cwd(),
        "public",
        "fonts",
        "CinzelDecorative-Regular.ttf"
      );
      const fontBytes = await fs.readFile(fontPath);
      testFont = await pdfDoc.embedFont(fontBytes);
    } catch (fontError) {
      console.log("Test font loading failed, using default:", fontError);
      testFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    }

    // 테스트 텍스트 (영문으로 변경) - 400을 중심으로 정렬
    const testName = "JANE M. Doe";
    const testNameWidth = testFont.widthOfTextAtSize(testName, 58);
    page.drawText(testName, {
      x: 425 - testNameWidth / 2, // 400을 중심으로 텍스트가 좌우로 퍼지게 정렬
      y: 320, // Y 좌표
      size: 58,
      font: testFont, // Cinzel Decorative 폰트 사용
      color: rgb(1, 0, 0), // 빨간색으로 표시
    });

    // 테스트 날짜 추가 (북미식)
    const testDate = "January 15, 2024";
    page.drawText(testDate, {
      x: 425, // 고정 위치 (실제 수료증과 동일)
      y: 172, // 고정 위치 (실제 수료증과 동일)
      size: 12, // 날짜 글자 크기
      font: font,
      color: rgb(0, 0, 1), // 파란색으로 표시 (테스트용)
    });

    // 테스트 Certificate Number 추가
    const testCIN = "TEST-001-00F-ABCD1234";
    page.drawText(testCIN, {
      x: width - 362, // 우하단 위치 (실제 수료증과 동일)
      y: 37, // 하단에서 80px 위
      size: 10,
      font: font,
      color: rgb(0, 1, 0), // 녹색으로 표시 (테스트용)
    });

    const pdfBytes = await pdfDoc.save();
    const fileName = "test_certificate.pdf";

    // Google Cloud Storage에 업로드 시도
    try {
      const storageInstance = getStorage();
      const bucketName =
        process.env.GOOGLE_CLOUD_STORAGE_BUCKET || "utip_gcs_test";
      const bucket = storageInstance.bucket(bucketName);

      const file = bucket.file(`certificates/${fileName}`);

      await file.save(pdfBytes, {
        metadata: {
          contentType: "application/pdf",
        },
      });

      // 공개 URL 반환
      const publicUrl = `https://storage.googleapis.com/${bucketName}/certificates/${fileName}`;
      console.log("Test certificate uploaded to GCS:", publicUrl);
      return publicUrl;
    } catch (gcsError) {
      console.warn(
        "GCS upload failed for test certificate, falling back to local storage:",
        gcsError
      );

      // GCS 실패 시 로컬 저장 (백업)
      const filePath = path.join(
        process.cwd(),
        "public",
        "certificates",
        fileName
      );

      const certificatesDir = path.join(
        process.cwd(),
        "public",
        "certificates"
      );
      try {
        await fs.access(certificatesDir);
      } catch {
        await fs.mkdir(certificatesDir, { recursive: true });
      }

      await fs.writeFile(filePath, pdfBytes);
      return `/certificates/${fileName}`;
    }
  } catch (error) {
    console.error("Test PDF generation error:", error);
    throw error;
  }
}
