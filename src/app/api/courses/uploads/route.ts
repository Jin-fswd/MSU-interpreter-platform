import { NextRequest, NextResponse } from "next/server";
import { Storage } from "@google-cloud/storage";
import { IncomingForm, File } from "formidable";
import { Readable } from "stream";
import type { IncomingMessage } from "http";
import { format } from "util";

export const config = {
  api: {
    bodyParser: false,
  },
};

// Storage 인스턴스를 lazy하게 초기화
let storage: Storage | null = null;

function getStorage(): Storage {
  if (!storage) {
    try {
      if (
        process.env.GOOGLE_SERVICE_ACCOUNT_KEY &&
        process.env.GOOGLE_SERVICE_ACCOUNT_KEY.trim() !== ""
      ) {
        // 배포 환경: JSON 문자열로 된 서비스 계정 키 사용
        const serviceAccountKey = JSON.parse(
          process.env.GOOGLE_SERVICE_ACCOUNT_KEY
        );
        storage = new Storage({
          projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
          credentials: serviceAccountKey,
        });
        console.log("Using GOOGLE_SERVICE_ACCOUNT_KEY for authentication");
      } else if (
        process.env.GOOGLE_APPLICATION_CREDENTIALS &&
        process.env.GOOGLE_APPLICATION_CREDENTIALS.trim() !== ""
      ) {
        // 개발 환경: JSON 파일 경로 사용
        storage = new Storage({
          projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
          keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
        });
        console.log("Using GOOGLE_APPLICATION_CREDENTIALS for authentication");
      } else {
        throw new Error(
          "Google Cloud Storage credentials not found. Please set either GOOGLE_SERVICE_ACCOUNT_KEY or GOOGLE_APPLICATION_CREDENTIALS"
        );
      }
    } catch (error) {
      console.error("Error initializing Google Cloud Storage:", error);
      throw error;
    }
  }
  return storage;
}

export function POST(req: NextRequest): Promise<Response> {
  const reader = req.body?.getReader();
  const chunks: Uint8Array[] = [];

  return new Promise<Response>(async (resolve) => {
    try {
      // 요청 시점에 Storage 초기화
      const storageInstance = getStorage();
      const bucketName =
        process.env.GOOGLE_CLOUD_STORAGE_BUCKET || "utip_gcs_test";
      const bucket = storageInstance.bucket(bucketName);

      if (reader) {
        let done = false;

        while (!done) {
          const { value, done: readerDone } = await reader.read();
          if (value) chunks.push(value);
          done = readerDone;
        }
      }

      const buffer = Buffer.concat(chunks);
      const stream = Readable.from(buffer);

      const form = new IncomingForm({
        keepExtensions: true,
        multiples: false,
        maxFileSize: 5 * 1024 * 1024, // 5MB 제한
      });

      const nodeReq = Object.assign(stream, {
        headers: Object.fromEntries(req.headers),
        method: req.method,
        url: req.url,
      }) as unknown as IncomingMessage;

      form.parse(nodeReq, async (err, fields, files) => {
        if (err) {
          console.error("File upload error:", err);
          return resolve(
            NextResponse.json({ error: "Upload failed" }, { status: 500 })
          );
        }

        try {
          const fileData = files.file as File | File[];
          const uploadedFile = Array.isArray(fileData) ? fileData[0] : fileData;

          if (!uploadedFile) {
            return resolve(
              NextResponse.json({ error: "No file uploaded" }, { status: 400 })
            );
          }

          // 파일 유효성 검사
          if (!uploadedFile.mimetype?.startsWith("image/")) {
            return resolve(
              NextResponse.json(
                { error: "Only image files are allowed" },
                { status: 400 }
              )
            );
          }

          // 고유한 파일명 생성
          const timestamp = Date.now();
          const randomString = Math.random().toString(36).substring(2, 15);
          const fileExtension =
            uploadedFile.originalFilename?.split(".").pop() || "jpg";
          const fileName = `${randomString}${timestamp}.${fileExtension}`;

          // GCS에 파일 업로드
          const blob = bucket.file(fileName);
          const blobStream = blob.createWriteStream({
            metadata: {
              contentType: uploadedFile.mimetype || "image/jpeg",
            },
          });

          // 파일 데이터 읽기
          const fileBuffer = await import("fs").then((fs) =>
            fs.readFileSync(uploadedFile.filepath)
          );

          blobStream.on("error", (error) => {
            console.error("GCS upload error:", error);
            resolve(
              NextResponse.json({ error: "GCS upload failed" }, { status: 500 })
            );
          });

          blobStream.on("finish", () => {
            // 공개 URL 생성
            const publicUrl = format(
              `https://storage.googleapis.com/${bucket.name}/${blob.name}`
            );

            // 로컬 임시 파일 삭제
            import("fs").then((fs) => {
              try {
                fs.unlinkSync(uploadedFile.filepath);
              } catch (cleanupError) {
                console.warn("Cleanup error:", cleanupError);
              }
            });

            resolve(
              NextResponse.json({
                filePath: publicUrl,
                fileName: fileName,
              })
            );
          });

          // 파일 데이터 스트리밍
          blobStream.end(fileBuffer);
        } catch (error) {
          console.error("GCS processing error:", error);
          resolve(
            NextResponse.json(
              { error: "Upload processing failed" },
              { status: 500 }
            )
          );
        }
      });
    } catch (error) {
      console.error("Storage initialization error:", error);
      resolve(
        NextResponse.json(
          { error: "Storage initialization failed" },
          { status: 500 }
        )
      );
    }
  });
}
