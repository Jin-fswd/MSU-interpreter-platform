import "dotenv/config";
import { readFileSync } from "node:fs";
import { db } from "../lib/db";
import {
  courseChapterTable,
  chapterVideosTable,
  quizzesTable,
  quizQuestionsTable,
  quizOptions,
  userAnswersTable,
  userProgressTable,
} from "../db/schema";
import { and, eq, inArray } from "drizzle-orm";

type CsvRecord = string[];

type ParsedOption = {
  text: string;
  isCorrect: boolean;
  order: number;
};

type ParsedQuestion = {
  text: string;
  type: string;
  order: number;
  options: ParsedOption[];
};

type ParsedQuiz = {
  duration: number;
  questions: ParsedQuestion[];
};

type LessonPlan = {
  title: string;
  order: number;
};

type QuizPlan = {
  title: string;
  filePath: string;
  order: number;
};

const CHAPTER6_QUIZ_DIR =
  "C:/Users/Burger/Downloads/MSU Website/MSU Website/Quiz files/MIPCP_Rosetta/Chapter 6";

const lessons: LessonPlan[] = [
  { title: "6.1.1 How to Study", order: 1 },
  { title: "Overview (Chp 1)", order: 2 },
  { title: "Integumentary System (Chp 5)", order: 5 },
  { title: "Musculoskeletal System (Chp 6-11)", order: 8 },
  { title: "Nervous System (Chp 12-16)", order: 11 },
  { title: "Endocrine System (Chp 17)", order: 14 },
  { title: "Cardiovascular System (Chp 18-20)", order: 17 },
  { title: "Immune System (Chp 21)", order: 20 },
  { title: "Respiratory System (Chp 22)", order: 23 },
  { title: "Digestive System (Chp 23)", order: 26 },
  { title: "Urinary System (Chp 25)", order: 29 },
  { title: "Reproductive System (Chp 27-28)", order: 32 },
];

const quizzes: QuizPlan[] = [
  {
    title: "Overview Quiz (Easy)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Overview Quiz (Easy).csv`,
    order: 3,
  },
  {
    title: "Overview Quiz (Hard)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Overview Quiz (Hard).csv`,
    order: 4,
  },
  {
    title: "Integumentary System Quiz (Easy)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Integumentary System Quiz (Easy).csv`,
    order: 6,
  },
  {
    title: "Integumentary System Quiz (Hard)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Integumentary System Quiz (Hard).csv`,
    order: 7,
  },
  {
    title: "Musculoskeletal System Quiz (Easy)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Musculoskeletal System Quiz (Easy).csv`,
    order: 9,
  },
  {
    title: "Musculoskeletal System Quiz (Hard)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Musculoskeletal System Quiz (Hard).csv`,
    order: 10,
  },
  {
    title: "Nervous System Quiz (Easy)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Nervous System Quiz (Easy).csv`,
    order: 12,
  },
  {
    title: "Nervous System Quiz (Hard)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Nervous System Quiz (Hard).csv`,
    order: 13,
  },
  {
    title: "Endocrine System Quiz (Easy)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Endocrine System Quiz (Easy).csv`,
    order: 15,
  },
  {
    title: "Endocrine System Quiz (Hard)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Endocrine System Quiz (Hard).csv`,
    order: 16,
  },
  {
    title: "Cardiovascular System Quiz (Easy)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Cardiovascular System Quiz (Easy).csv`,
    order: 18,
  },
  {
    title: "Cardiovascular System Quiz (Hard)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Cardiovascular System Quiz (Hard).csv`,
    order: 19,
  },
  {
    title: "Immune System Quiz (Easy)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Immune System Quiz (Easy).csv`,
    order: 21,
  },
  {
    title: "Immune System Quiz (Hard)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Immune System Quiz (Hard).csv`,
    order: 22,
  },
  {
    title: "Respiratory System Quiz (Easy)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Respiratory System Quiz (Easy).csv`,
    order: 24,
  },
  {
    title: "Respiratory System Quiz (Hard)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Respiratory System Quiz (Hard).csv`,
    order: 25,
  },
  {
    title: "Digestive System Quiz (Easy)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Digestive System Quiz (Easy).csv`,
    order: 27,
  },
  {
    title: "Digestive System Quiz (Hard)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Digestive System Quiz (Hard).csv`,
    order: 28,
  },
  {
    title: "Urinary System Quiz (Easy)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Urinary System Quiz (Easy).csv`,
    order: 30,
  },
  {
    title: "Urinary System Quiz (Hard)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Urinary System Quiz (Hard).csv`,
    order: 31,
  },
  {
    title: "Reproductive System Quiz (Easy)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Reproductive System Quiz (Easy).csv`,
    order: 33,
  },
  {
    title: "Reproductive System Quiz (Hard)",
    filePath: `${CHAPTER6_QUIZ_DIR}/tutor-quiz-Reproductive System Quiz (Hard).csv`,
    order: 34,
  },
];

function parseCsvLine(line: string): CsvRecord {
  const record: string[] = [];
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
      record.push(current);
      current = "";
      continue;
    }

    current += ch;
  }

  record.push(current);
  return record;
}

function parseCsvContent(csv: string): CsvRecord[] {
  return csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map(parseCsvLine);
}

function mapQuestionType(rawType: string): string {
  const normalized = rawType.trim().toLowerCase();
  if (
    normalized === "single_choice" ||
    normalized === "multiple_choice" ||
    normalized === "true_false" ||
    normalized === "true/false" ||
    normalized === "boolean"
  ) {
    return "multiple_choice";
  }
  return "short_answer";
}

function parseQuizRows(rows: CsvRecord[]): ParsedQuiz {
  const settings = rows.find((row) => row[0] === "settings");
  const duration = Number(settings?.[3] ?? 75);
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 75;

  const questions: ParsedQuestion[] = [];
  let currentQuestion: ParsedQuestion | null = null;

  for (const row of rows) {
    if (row[0] === "question") {
      if (currentQuestion) questions.push(currentQuestion);
      currentQuestion = {
        text: row[1] ?? "",
        type: mapQuestionType(row[3] ?? "single_choice"),
        order: Number(row[5] ?? questions.length + 1) || questions.length + 1,
        options: [],
      };
      continue;
    }

    if (row[0] === "answer" && currentQuestion) {
      currentQuestion.options.push({
        text: row[1] ?? "",
        isCorrect: row[3] === "1",
        order: Number(row[6] ?? currentQuestion.options.length + 1) || currentQuestion.options.length + 1,
      });
    }
  }

  if (currentQuestion) questions.push(currentQuestion);

  return {
    duration: safeDuration,
    questions: questions
      .map((q) => ({ ...q, options: [...q.options].sort((a, b) => a.order - b.order) }))
      .sort((a, b) => a.order - b.order),
  };
}

async function deleteChapterQuizzes(chapterId: number) {
  const existingQuizzes = await db
    .select({ id: quizzesTable.id })
    .from(quizzesTable)
    .where(eq(quizzesTable.chapter_id, chapterId));

  const quizIds = existingQuizzes.map((q) => q.id);
  if (quizIds.length === 0) return;

  const questions = await db
    .select({ id: quizQuestionsTable.id })
    .from(quizQuestionsTable)
    .where(inArray(quizQuestionsTable.quiz_id, quizIds));

  const questionIds = questions.map((q) => q.id);
  if (questionIds.length > 0) {
    await db
      .delete(userAnswersTable)
      .where(inArray(userAnswersTable.question_id, questionIds));
    await db.delete(quizOptions).where(inArray(quizOptions.question_id, questionIds));
    await db
      .delete(quizQuestionsTable)
      .where(inArray(quizQuestionsTable.id, questionIds));
  }

  await db.delete(userProgressTable).where(inArray(userProgressTable.quiz_id, quizIds));
  await db.delete(quizzesTable).where(inArray(quizzesTable.id, quizIds));
}

async function main() {
  const [chapter6] = await db
    .select()
    .from(courseChapterTable)
    .where(and(eq(courseChapterTable.course_id, 5), eq(courseChapterTable.order, 6)));

  if (!chapter6) {
    throw new Error("Rosetta chapter 6 not found");
  }

  const existingLessons = await db
    .select()
    .from(chapterVideosTable)
    .where(eq(chapterVideosTable.chapter_id, chapter6.id));

  const existingByTitle = new Map(existingLessons.map((l) => [l.title, l]));
  const defaultVideoLink =
    existingByTitle.get("6.1.1 How to Study")?.video_link ??
    "https://www.youtube.com/watch?v=ogqaMWnOoFA";

  for (const lesson of lessons) {
    const existing = existingByTitle.get(lesson.title);
    if (existing) {
      await db
        .update(chapterVideosTable)
        .set({
          order: lesson.order,
          duration: lesson.title === "6.1.1 How to Study" ? existing.duration : 0,
          is_locked: lesson.order === 1 ? 0 : 1,
        })
        .where(eq(chapterVideosTable.id, existing.id));
      continue;
    }

    await db.insert(chapterVideosTable).values({
      chapter_id: chapter6.id,
      title: lesson.title,
      video_link: lesson.title === "6.1.1 How to Study" ? defaultVideoLink : "",
      duration: 0,
      is_locked: lesson.order === 1 ? 0 : 1,
      order: lesson.order,
    });
  }

  await deleteChapterQuizzes(chapter6.id);

  const insertedQuizIds: Array<{ id: number; title: string; order: number }> = [];
  for (const quiz of quizzes) {
    const csv = readFileSync(quiz.filePath, "utf8");
    const parsed = parseQuizRows(parseCsvContent(csv));

    const [insertedQuiz] = await db
      .insert(quizzesTable)
      .values({
        chapter_id: chapter6.id,
        title: quiz.title,
        duration: parsed.duration,
        order: quiz.order,
      })
      .returning({ id: quizzesTable.id });

    insertedQuizIds.push({ id: insertedQuiz.id, title: quiz.title, order: quiz.order });

    for (const question of parsed.questions) {
      const [insertedQuestion] = await db
        .insert(quizQuestionsTable)
        .values({
          quiz_id: insertedQuiz.id,
          question_text: question.text,
          question_type: question.type,
          order: question.order,
        })
        .returning({ id: quizQuestionsTable.id });

      if (question.options.length > 0) {
        await db.insert(quizOptions).values(
          question.options.map((option) => ({
            question_id: insertedQuestion.id,
            option_text: option.text,
            question_imgUrl: null,
            is_correct: option.isCorrect ? 1 : 0,
            order: option.order,
          }))
        );
      }
    }
  }

  console.log(
    JSON.stringify(
      {
        chapterId: chapter6.id,
        lessonCount: lessons.length,
        quizCount: insertedQuizIds.length,
        quizSummary: insertedQuizIds.sort((a, b) => a.order - b.order),
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error("Setup failed:", error);
  process.exit(1);
});
