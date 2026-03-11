import "dotenv/config";
import { readFileSync } from "node:fs";
import { db } from "../lib/db";
import {
  coursesTable,
  courseChapterTable,
  chapterVideosTable,
} from "../db/schema";
import { eq } from "drizzle-orm";

type CsvRow = string[];

type VideoRow = {
  title: string;
  url: string;
  durationSeconds: number;
  chapterNo: number;
};

const DEFAULT_CSV_PATH = "D:/workspace/asset/MIPCP.csv";
const COURSE_TITLE =
  "Medical Interpreter Professional Certificate Program (40-hour, All-language)";
const SHORT_DESCRIPTION =
  "Language-neutral 40-hour medical interpreter certificate program.";
const FULL_DESCRIPTION = `The Medical Interpreter Professional Certificate Program (MIPCP) is designed to equip interpreters with practical and ethical competencies for healthcare settings.

This 40-hour, language-neutral program is delivered in English and focuses on:

- Core ethics and professional conduct
- Interpreting skills and tools
- Real-world call flow and scenario practice
- Medical terminology and study strategies

The curriculum supports both new interpreters and experienced professionals who want to strengthen quality, accuracy, and confidence in medical encounters.`;

const CHAPTER_TITLES: Record<number, string> = {
  1: "Chapter 1 - Foundations and Ethics",
  2: "Chapter 2 - Interpreting Skills and Tools",
  3: "Chapter 3 - Session Workflow and FAQs",
  4: "Chapter 4 - Scenario Practice",
  5: "Chapter 5 - Medical Terminology",
  6: "Chapter 6 - Study Strategy",
};

function parseArgs() {
  const args = process.argv.slice(2);
  const params = new Map<string, string>();

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (!arg.startsWith("--")) continue;
    const key = arg.slice(2);
    const value = args[i + 1];
    if (!value || value.startsWith("--")) {
      params.set(key, "true");
      continue;
    }
    params.set(key, value);
    i += 1;
  }

  return {
    csvPath: params.get("csvPath") ?? DEFAULT_CSV_PATH,
  };
}

function parseCsvLine(line: string): CsvRow {
  const row: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      const next = line[i + 1];
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (ch === "," && !inQuotes) {
      row.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  row.push(current);
  return row;
}

function parseCsv(csvText: string): CsvRow[] {
  return csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map(parseCsvLine);
}

function detectChapterNo(title: string, fallback: number): number {
  const match = title.match(/^(\d+)\./);
  if (!match) return fallback;
  const parsed = Number(match[1]);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 6) return fallback;
  return parsed;
}

function toVideoRows(rows: CsvRow[]): VideoRow[] {
  const body = rows.slice(1);
  const videos: VideoRow[] = [];
  let currentChapter = 1;

  for (const row of body) {
    const title = row[1] ?? "";
    const url = row[2] ?? "";
    const durationRaw = Number(row[3] ?? 0);
    const durationSeconds =
      Number.isFinite(durationRaw) && durationRaw > 0 ? Math.floor(durationRaw) : 0;
    if (!title || !url) continue;

    currentChapter = detectChapterNo(title, currentChapter);
    videos.push({
      title,
      url,
      durationSeconds,
      chapterNo: currentChapter,
    });
  }

  return videos;
}

async function main() {
  const { csvPath } = parseArgs();
  const csvText = readFileSync(csvPath, "utf8");
  const rows = parseCsv(csvText);
  const videos = toVideoRows(rows);
  if (videos.length === 0) {
    throw new Error("No videos parsed from CSV");
  }

  const [referenceCourse] = await db
    .select()
    .from(coursesTable)
    .where(eq(coursesTable.id, 5));
  if (!referenceCourse) {
    throw new Error("Reference course(id=5) not found");
  }

  const [newCourse] = await db
    .insert(coursesTable)
    .values({
      title: COURSE_TITLE,
      description: FULL_DESCRIPTION,
      shortDescription: SHORT_DESCRIPTION,
      imageUrl: referenceCourse.imageUrl,
      price: referenceCourse.price,
      duration: 2400,
      total_enrolled: 0,
      certificate_enabled: referenceCourse.certificate_enabled ?? 0,
      is_active: 1,
    })
    .returning();

  const chapterIdMap = new Map<number, number>();
  for (let chapterNo = 1; chapterNo <= 6; chapterNo += 1) {
    const [chapter] = await db
      .insert(courseChapterTable)
      .values({
        course_id: newCourse.id,
        title: CHAPTER_TITLES[chapterNo],
        pass_score: 70,
        order: chapterNo,
      })
      .returning();
    chapterIdMap.set(chapterNo, chapter.id);
  }

  const chapterVideoCounts = new Map<number, number>();
  for (const video of videos) {
    const chapterId = chapterIdMap.get(video.chapterNo);
    if (!chapterId) throw new Error(`Missing chapter for chapterNo=${video.chapterNo}`);

    const nextOrder = (chapterVideoCounts.get(video.chapterNo) ?? 0) + 1;
    chapterVideoCounts.set(video.chapterNo, nextOrder);

    await db.insert(chapterVideosTable).values({
      chapter_id: chapterId,
      title: video.title,
      video_link: video.url,
      duration: video.durationSeconds,
      is_locked: video.chapterNo === 1 && nextOrder === 1 ? 0 : 1,
      order: nextOrder,
    });
  }

  const chapterSummary = Array.from(chapterVideoCounts.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([chapterNo, count]) => ({
      chapterNo,
      chapterId: chapterIdMap.get(chapterNo),
      videos: count,
    }));

  console.log(
    JSON.stringify(
      {
        imported: true,
        courseId: newCourse.id,
        title: newCourse.title,
        totalVideos: videos.length,
        chapterSummary,
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error("Import failed:", error);
  process.exit(1);
});
