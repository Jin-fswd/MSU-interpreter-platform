import { NextRequest, NextResponse } from "next/server";
import { IncomingForm, File } from "formidable";
import fs from "fs";
import path from "path";
import { Readable } from "stream";

export async function POST(req: NextRequest) {
  const uploadDir = path.join(process.cwd(), "public/uploads");

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const reader = req.body?.getReader();
  const chunks: Uint8Array[] = [];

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
    uploadDir,
    keepExtensions: true,
    multiples: false,
  });

  return await new Promise((resolve, reject) => {
    const nodeReq: any = Object.assign(stream, {
      headers: Object.fromEntries(req.headers),
      method: req.method,
      url: req.url,
    });

    form.parse(nodeReq, (err, fields, files) => {
      if (err) {
        console.error("File upload error:", err);
        return resolve(
          NextResponse.json({ error: "Upload failed" }, { status: 500 })
        );
      }

      const fileData = files.file as File | File[];
      const uploadedFile = Array.isArray(fileData) ? fileData[0] : fileData;

      const fileName = path.basename(
        uploadedFile.filepath || uploadedFile.originalFilename || "uploaded"
      );
      const filePath = `/uploads/${fileName}`;

      return resolve(NextResponse.json({ filePath }));
    });
  });
}
