import { PDFDocument, PDFFont, rgb, StandardFonts } from "pdf-lib";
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

/** CIN 텍스트 위치 (842×595 landscape). x는 문자열 왼쪽 끝 = width − 이 값. */
const CIN_FONT_SIZE = 10;
const CIN_OFFSET_FROM_RIGHT = 373;
const CIN_BASELINE_Y = 45;

const DATE_OF_ISSUE_FONT_SIZE = 12;
const DATE_OF_ISSUE_CENTER_X = 455;
const DATE_OF_ISSUE_BASELINE_Y = 172.5;

/** 58pt 기준으로 보더 안에 들어가는 이름 최대 폭(이 문자열 폭과 동일하게 제한) */
const NAME_MAX_WIDTH_REFERENCE = "ABCDEFGHIJKLMNOPO";
const NAME_FONT_SIZE_MAX = 58;
/** 선호 최소 크기; 그 아래는 극단적으로 긴 이름일 때만 */
const NAME_FONT_SIZE_PREFERRED_MIN = 12;
const NAME_FONT_SIZE_ABSOLUTE_MIN = 8;

function fitNameFontSize(
  font: PDFFont,
  text: string,
  maxWidth: number
): number {
  let size = NAME_FONT_SIZE_MAX;
  const step = 0.5;
  while (
    size > NAME_FONT_SIZE_PREFERRED_MIN &&
    font.widthOfTextAtSize(text, size) > maxWidth
  ) {
    size -= step;
  }
  while (
    size > NAME_FONT_SIZE_ABSOLUTE_MIN &&
    font.widthOfTextAtSize(text, size) > maxWidth
  ) {
    size -= step;
  }
  return Math.max(size, NAME_FONT_SIZE_ABSOLUTE_MIN);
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
      "TEMPLATE.png"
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

    // Cinzel Decorative 폰트 로드 (이름·날짜·CIN 공통)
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

    const nameMaxWidth = nameFont.widthOfTextAtSize(
      NAME_MAX_WIDTH_REFERENCE,
      NAME_FONT_SIZE_MAX
    );
    const nameFontSize = fitNameFontSize(nameFont, data.userName, nameMaxWidth);

    // 수료자 이름 추가 (길면 폰트 축소로 보더 안 유지)
    const nameWidth = nameFont.widthOfTextAtSize(data.userName, nameFontSize);
    page.drawText(data.userName, {
      x: 425 - nameWidth / 2,
      y: 320,
      size: nameFontSize,
      font: nameFont,
      color: rgb(0.2, 0.2, 0.2),
    });

    // CIN 추가 (이름과 동일 Cinzel Decorative)
    page.drawText(data.CIN, {
      x: width - CIN_OFFSET_FROM_RIGHT,
      y: CIN_BASELINE_Y,
      size: CIN_FONT_SIZE,
      font: nameFont,
      color: rgb(0.4, 0.4, 0.4),
    });

    // Date of Issue (Cinzel Decorative, 가운데 정렬)
    const dateWidth = nameFont.widthOfTextAtSize(
      data.completionDate,
      DATE_OF_ISSUE_FONT_SIZE
    );
    page.drawText(data.completionDate, {
      x: DATE_OF_ISSUE_CENTER_X - dateWidth / 2,
      y: DATE_OF_ISSUE_BASELINE_Y,
      size: DATE_OF_ISSUE_FONT_SIZE,
      font: nameFont,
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
      "TEMPLATE.png"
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

    // 테스트 텍스트 — 실제 발급과 동일한 폭 제한·폰트 크기 조정
    const testName = "JANE M. Doe";
    const testNameMaxWidth = testFont.widthOfTextAtSize(
      NAME_MAX_WIDTH_REFERENCE,
      NAME_FONT_SIZE_MAX
    );
    const testNameSize = fitNameFontSize(testFont, testName, testNameMaxWidth);
    const testNameWidth = testFont.widthOfTextAtSize(testName, testNameSize);
    page.drawText(testName, {
      x: 425 - testNameWidth / 2,
      y: 320,
      size: testNameSize,
      font: testFont,
      color: rgb(1, 0, 0),
    });

    // 테스트 날짜 (MM/DD/YYYY, 실제 발급과 동일 폰트·정렬)
    const testDate = "03/25/2026";
    const testDateWidth = testFont.widthOfTextAtSize(
      testDate,
      DATE_OF_ISSUE_FONT_SIZE
    );
    page.drawText(testDate, {
      x: DATE_OF_ISSUE_CENTER_X - testDateWidth / 2,
      y: DATE_OF_ISSUE_BASELINE_Y,
      size: DATE_OF_ISSUE_FONT_SIZE,
      font: testFont,
      color: rgb(0, 0, 1), // 파란색으로 표시 (테스트용)
    });

    // 테스트 Certificate Number 추가 (실제 발급과 동일 상수·폰트)
    const testCIN = "TEST-001-00F-ABCD123";
    page.drawText(testCIN, {
      x: width - CIN_OFFSET_FROM_RIGHT,
      y: CIN_BASELINE_Y,
      size: CIN_FONT_SIZE,
      font: testFont,
      color: rgb(0, 1, 0), // 녹색으로 표시 (테스트용)
    });

    const pdfBytes = await pdfDoc.save();
    const fileName = "test_certificate.pdf";

    // 테스트 발급은 로컬만 사용 (GCS 비활성화)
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
  } catch (error) {
    console.error("Test PDF generation error:", error);
    throw error;
  }
}
