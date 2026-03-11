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

const DEFAULT_CSV_PATH = "D:/workspace/asset/Rosetta.csv";
const COURSE_TITLE =
  "Rosetta Languages - Medical Interpreter Professional Certificate Program (40-hour, All-language)";
const SHORT_DESCRIPTION =
  "Exclusive 40-hour training for Rosetta Languages interpreters.";
const FULL_DESCRIPTION = `IMPORTANT: This course is exclusively designed for Rosetta Languages interpreters.

If you are an interpreter from Rosetta Languages and do not have the password, please contact your company for access.
If you are not affiliated with Rosetta Languages, please explore the regular Medical Interpreter Professional Certificate Program (MIPCP) on the Courses page to take the course.
Any individuals who are not part of Rosetta Languages will be removed from the course, and any issued certificates will be voided.

Course Syllabus Download Link
OpenStax Anatomy and Physiology Textbook Download Link
Instructor Mason's LinkedIn Page Link
IMIA Interpreter Training Course Registry Link

The Medical Interpreter Professional Certificate Program (MIPCP) is meticulously designed to equip individuals with the essential skills and knowledge required to excel in the demanding field of medical interpretation. This comprehensive 40-hour program is meticulously structured to provide participants with a solid foundation in medical terminology, cross-cultural communication, and interpreting techniques necessary to facilitate effective communication between healthcare professionals and Limited English Proficient patients.

Throughout the MIPCP, participants will delve into various aspects of medical interpretation, including but not limited to:

- Exploring ethical standards and professional conduct guidelines specific to medical interpretation.
- Understanding medical terminology and jargon commonly encountered in healthcare settings.
- Mastering techniques for accurate and efficient interpretation in medical encounters.
- Practicing interpreting through immersive exercises and examples.

Led by experienced instructor, Mason U., CMI-Korean, CoreCHI-Performance, this language-neutral program is conducted entirely in English, ensuring accessibility for participants from diverse linguistic backgrounds. Whether you are seeking to launch a career in medical interpretation or enhance your existing skill set, this program offers a rigorous yet rewarding educational experience tailored to meet the demands of today's healthcare landscape.

Upon successful completion of the Medical Interpreter Professional Certificate Program, participants will emerge equipped with the requisite expertise and certification to embark on a fulfilling career path as competent and ethical medical interpreters, bridging language barriers to facilitate optimal patient care.

Enroll today and embark on your journey towards becoming a proficient and respected medical interpreter.`;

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
  // skip header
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
    .where(eq(coursesTable.id, 1));

  if (!referenceCourse) {
    throw new Error("Reference course(id=1) not found");
  }

  const [newCourse] = await db
    .insert(coursesTable)
    .values({
      title: COURSE_TITLE,
      description: FULL_DESCRIPTION,
      shortDescription: SHORT_DESCRIPTION,
      imageUrl: referenceCourse.imageUrl,
      price: referenceCourse.price,
      duration: 2400, // 40 hours in minutes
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
    if (!chapterId) {
      throw new Error(`Missing chapter for chapterNo=${video.chapterNo}`);
    }

    const currentOrder = (chapterVideoCounts.get(video.chapterNo) ?? 0) + 1;
    chapterVideoCounts.set(video.chapterNo, currentOrder);

    await db.insert(chapterVideosTable).values({
      chapter_id: chapterId,
      title: video.title,
      video_link: video.url,
      duration: video.durationSeconds,
      is_locked: currentOrder === 1 && video.chapterNo === 1 ? 0 : 1,
      order: currentOrder,
    });
  }

  const summary = Array.from(chapterVideoCounts.entries())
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
        chapterSummary: summary,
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
