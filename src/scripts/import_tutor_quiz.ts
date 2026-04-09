import "dotenv/config";
import { readFileSync } from "node:fs";
import { db } from "../lib/db";
import {
  quizzesTable,
  quizQuestionsTable,
  quizOptions,
  userProgressTable,
  userAnswersTable,
} from "../db/schema";
import { eq, inArray } from "drizzle-orm";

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
  title: string;
  description: string;
  duration: number;
  questions: ParsedQuestion[];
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

  const chapterIdRaw = params.get("chapterId");
  if (!chapterIdRaw) {
    throw new Error("Missing required argument: --chapterId");
  }

  const chapterId = Number(chapterIdRaw);
  if (!Number.isInteger(chapterId) || chapterId <= 0) {
    throw new Error(`Invalid --chapterId: ${chapterIdRaw}`);
  }

  const csvPath =
    params.get("csvPath") ??
    "C:/Users/Burger/Downloads/MSU Website/MSU Website/Quiz files/NBCMI #1/tutor-quiz-Practice Written Exam #1.csv";

  const replaceExisting = params.get("replaceExisting") === "true";
  const dryRun = params.get("dryRun") === "true";
  const quizOrderRaw = params.get("quizOrder");
  const quizOrder =
    quizOrderRaw !== undefined ? Number(quizOrderRaw) : undefined;

  if (
    quizOrderRaw !== undefined &&
    (!Number.isInteger(quizOrder) || Number(quizOrder) <= 0)
  ) {
    throw new Error(`Invalid --quizOrder: ${quizOrderRaw}`);
  }

  return {
    chapterId,
    csvPath,
    replaceExisting,
    dryRun,
    quizOrder,
  };
}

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

function parseQuizFromRows(rows: CsvRecord[]): ParsedQuiz {
  const settings = rows.find((row) => row[0] === "settings");
  if (!settings) {
    throw new Error("CSV does not contain a settings row");
  }

  const title = settings[1] ?? "Imported Quiz";
  const description = settings[2] ?? "";
  const duration = Number(settings[3] ?? 0);
  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 75;

  const questions: ParsedQuestion[] = [];
  let currentQuestion: ParsedQuestion | null = null;

  for (const row of rows) {
    const rowType = row[0];

    if (rowType === "question") {
      if (currentQuestion) {
        questions.push(currentQuestion);
      }

      const text = row[1] ?? "";
      const rawType = row[3] ?? "single_choice";
      const orderRaw = Number(row[5] ?? 0);

      currentQuestion = {
        text,
        type: mapQuestionType(rawType),
        order: Number.isFinite(orderRaw) && orderRaw > 0 ? orderRaw : questions.length + 1,
        options: [],
      };
      continue;
    }

    if (rowType === "answer" && currentQuestion) {
      const text = row[1] ?? "";
      const isCorrect = row[3] === "1";
      const orderRaw = Number(row[6] ?? 0);
      currentQuestion.options.push({
        text,
        isCorrect,
        order:
          Number.isFinite(orderRaw) && orderRaw > 0
            ? orderRaw
            : currentQuestion.options.length + 1,
      });
    }
  }

  if (currentQuestion) {
    questions.push(currentQuestion);
  }

  if (questions.length === 0) {
    throw new Error("No questions parsed from CSV");
  }

  return {
    title,
    description,
    duration: safeDuration,
    questions: questions
      .map((q) => ({
        ...q,
        options: [...q.options].sort((a, b) => a.order - b.order),
      }))
      .sort((a, b) => a.order - b.order),
  };
}

async function deleteExistingQuizzesInChapter(chapterId: number) {
  const existingQuizzes = await db
    .select({ id: quizzesTable.id })
    .from(quizzesTable)
    .where(eq(quizzesTable.chapter_id, chapterId));

  if (existingQuizzes.length === 0) return;

  const quizIds = existingQuizzes.map((q) => q.id);

  const questionRows = await db
    .select({ id: quizQuestionsTable.id })
    .from(quizQuestionsTable)
    .where(inArray(quizQuestionsTable.quiz_id, quizIds));

  const questionIds = questionRows.map((q) => q.id);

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
  const { chapterId, csvPath, replaceExisting, dryRun, quizOrder } = parseArgs();

  const raw = readFileSync(csvPath, "utf8");
  const rows = parseCsvContent(raw);
  const quiz = parseQuizFromRows(rows);

  const totalOptions = quiz.questions.reduce((sum, q) => sum + q.options.length, 0);
  const totalCorrect = quiz.questions.reduce(
    (sum, q) => sum + q.options.filter((o) => o.isCorrect).length,
    0
  );

  const existingQuizzesInChapter = await db
    .select({
      id: quizzesTable.id,
      order: quizzesTable.order,
    })
    .from(quizzesTable)
    .where(eq(quizzesTable.chapter_id, chapterId));

  const maxExistingOrder =
    existingQuizzesInChapter.length > 0
      ? Math.max(...existingQuizzesInChapter.map((q) => q.order ?? 0))
      : 0;
  const finalQuizOrder = quizOrder ?? maxExistingOrder + 1;

  if (dryRun) {
    console.log(
      JSON.stringify(
        {
          imported: false,
          dryRun: true,
          chapterId,
          title: quiz.title,
          descriptionLength: quiz.description.length,
          duration: quiz.duration,
          quizOrder: finalQuizOrder,
          questions: quiz.questions.length,
          options: totalOptions,
          correctOptions: totalCorrect,
        },
        null,
        2
      )
    );
    return;
  }

  if (replaceExisting) {
    await deleteExistingQuizzesInChapter(chapterId);
  }

  const [insertedQuiz] = await db
    .insert(quizzesTable)
    .values({
      chapter_id: chapterId,
      title: quiz.title,
      duration: quiz.duration,
      order: finalQuizOrder,
    })
    .returning({ id: quizzesTable.id });

  for (const question of quiz.questions) {
    const [insertedQuestion] = await db
      .insert(quizQuestionsTable)
      .values({
        quiz_id: insertedQuiz.id,
        question_text: question.text,
        question_type: question.type,
        order: question.order,
      })
      .returning({ id: quizQuestionsTable.id });

    const optionValues = question.options.map((option) => ({
      question_id: insertedQuestion.id,
      option_text: option.text,
      question_imgUrl: null,
      is_correct: option.isCorrect ? 1 : 0,
      order: option.order,
    }));

    if (optionValues.length > 0) {
      await db.insert(quizOptions).values(optionValues);
    }
  }

  // Small import summary for quick verification in terminal.
  console.log(
    JSON.stringify(
      {
        imported: true,
        chapterId,
        quizId: insertedQuiz.id,
        title: quiz.title,
        descriptionLength: quiz.description.length,
        duration: quiz.duration,
        quizOrder: finalQuizOrder,
        questions: quiz.questions.length,
        options: totalOptions,
        correctOptions: totalCorrect,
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
