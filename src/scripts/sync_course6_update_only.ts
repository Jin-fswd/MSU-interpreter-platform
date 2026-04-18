import "dotenv/config";

import postgres from "postgres";

type Params = {
  sourceCourseId: number;
  targetCourseId: number;
  apply: boolean;
  allowOptionRebuild: boolean;
  sourceUrlEnv: string;
  targetUrlEnv: string;
};

type CourseRow = {
  id: number;
  title: string;
  description: string;
  shortDescription: string;
  imageUrl: string;
  price: number;
  duration: number;
  certificate_enabled: number;
};

type ChapterRow = {
  id: number;
  course_id: number;
  title: string;
  pass_score: number;
  order: number;
};

type LessonRow = {
  id: number;
  chapter_id: number;
  title: string;
  video_link: string;
  duration: number;
  is_locked: number;
  order: number | null;
};

type QuizRow = {
  id: number;
  chapter_id: number;
  title: string;
  duration: number;
  order: number | null;
};

type QuestionRow = {
  id: number;
  quiz_id: number;
  question_text: string;
  question_type: string;
  order: number | null;
};

type OptionRow = {
  id: number;
  question_id: number;
  option_text: string | null;
  question_imgUrl: string | null;
  is_correct: number;
  order: number | null;
};

type CourseShape = {
  course: CourseRow | null;
  chapters: ChapterRow[];
  lessons: LessonRow[];
  quizzes: QuizRow[];
  questions: QuestionRow[];
  options: OptionRow[];
  progress: {
    lessonProgress: number;
    quizProgress: number;
    userAnswers: number;
  };
};

type UpdateStatement = {
  entity: "course" | "chapter" | "lesson" | "quiz" | "question" | "option";
  id: number;
  summary: string;
  apply: (sql: postgres.Sql) => Promise<void>;
};

type BlockingDiff = {
  entity: string;
  key: string;
  reason: string;
};

function parseArgs(): Params {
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

  const sourceCourseId = Number(params.get("sourceCourseId") ?? "6");
  const targetCourseId = Number(
    params.get("targetCourseId") ?? params.get("courseId") ?? "6"
  );

  if (!Number.isInteger(sourceCourseId) || sourceCourseId <= 0) {
    throw new Error(`Invalid --sourceCourseId: ${params.get("sourceCourseId")}`);
  }

  if (!Number.isInteger(targetCourseId) || targetCourseId <= 0) {
    throw new Error(`Invalid --targetCourseId: ${params.get("targetCourseId")}`);
  }

  return {
    sourceCourseId,
    targetCourseId,
    apply: params.get("apply") === "true",
    allowOptionRebuild: params.get("allowOptionRebuild") === "true",
    sourceUrlEnv: params.get("sourceUrlEnv") ?? "POSTGRES_URL2",
    targetUrlEnv: params.get("targetUrlEnv") ?? "POSTGRES_URL",
  };
}

function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function mapByOrder<T extends { order: number | null }>(rows: T[]) {
  return new Map(rows.map((row) => [row.order ?? -1, row]));
}

function groupByNumberKey<T>(rows: T[], getKey: (row: T) => number) {
  const grouped = new Map<number, T[]>();

  for (const row of rows) {
    const key = getKey(row);
    const existing = grouped.get(key) ?? [];
    existing.push(row);
    grouped.set(key, existing);
  }

  return grouped;
}

function diffFields(
  target: Record<string, unknown>,
  source: Record<string, unknown>,
  fields: string[]
) {
  return fields.filter((field) => target[field] !== source[field]);
}

async function loadCourseShape(
  sql: postgres.Sql,
  courseId: number
): Promise<CourseShape> {
  const [course] = await sql<CourseRow[]>`
    select
      id,
      title,
      description,
      "shortDescription",
      "imageUrl",
      price,
      duration,
      certificate_enabled
    from courses
    where id = ${courseId}
  `;

  const chapters = await sql<ChapterRow[]>`
    select id, course_id, title, pass_score, "order"
    from "Course_Chapters"
    where course_id = ${courseId}
    order by "order", id
  `;

  const chapterIds = chapters.map((chapter) => chapter.id);

  const lessons =
    chapterIds.length > 0
      ? await sql<LessonRow[]>`
          select id, chapter_id, title, video_link, duration, is_locked, "order"
          from "Chapter_Videos"
          where chapter_id = any(${chapterIds})
          order by chapter_id, "order", id
        `
      : [];

  const quizzes =
    chapterIds.length > 0
      ? await sql<QuizRow[]>`
          select id, chapter_id, title, duration, "order"
          from "Quizzes"
          where chapter_id = any(${chapterIds})
          order by chapter_id, "order", id
        `
      : [];

  const quizIds = quizzes.map((quiz) => quiz.id);

  const questions =
    quizIds.length > 0
      ? await sql<QuestionRow[]>`
          select id, quiz_id, question_text, question_type, "order"
          from "Quiz_Questions"
          where quiz_id = any(${quizIds})
          order by quiz_id, "order", id
        `
      : [];

  const questionIds = questions.map((question) => question.id);

  const options =
    questionIds.length > 0
      ? await sql<OptionRow[]>`
          select id, question_id, option_text, "question_imgUrl", is_correct, "order"
          from "Quiz_Options"
          where question_id = any(${questionIds})
          order by question_id, "order", id
        `
      : [];

  const [progress] = await sql<{
    lessonProgress: number;
    quizProgress: number;
    userAnswers: number;
  }[]>`
    select
      (
        select count(*)::int
        from user_progress up
        inner join "Chapter_Videos" v on v.id = up.lesson_id
        inner join "Course_Chapters" c on c.id = v.chapter_id
        where c.course_id = ${courseId}
      ) as "lessonProgress",
      (
        select count(*)::int
        from user_progress up
        inner join "Quizzes" q on q.id = up.quiz_id
        inner join "Course_Chapters" c on c.id = q.chapter_id
        where c.course_id = ${courseId}
      ) as "quizProgress",
      (
        select count(*)::int
        from user_answers ua
        inner join "Quiz_Questions" qq on qq.id = ua.question_id
        inner join "Quizzes" q on q.id = qq.quiz_id
        inner join "Course_Chapters" c on c.id = q.chapter_id
        where c.course_id = ${courseId}
      ) as "userAnswers"
  `;

  return {
    course: course ?? null,
    chapters,
    lessons,
    quizzes,
    questions,
    options,
    progress,
  };
}

function buildPlan(
  source: CourseShape,
  target: CourseShape,
  allowOptionRebuild: boolean
) {
  const blockingDiffs: BlockingDiff[] = [];
  const updates: UpdateStatement[] = [];

  if (!source.course) {
    blockingDiffs.push({
      entity: "course",
      key: "source course",
      reason: "missing in source",
    });
    return { updates, blockingDiffs };
  }

  if (!target.course) {
    blockingDiffs.push({
      entity: "course",
      key: "target course",
      reason: "missing in target; would require insert",
    });
    return { updates, blockingDiffs };
  }

  const courseChangedFields = diffFields(target.course, source.course, [
    "title",
    "description",
    "shortDescription",
    "imageUrl",
    "price",
    "duration",
    "certificate_enabled",
  ]);

  if (courseChangedFields.length > 0) {
    updates.push({
      entity: "course",
      id: target.course.id,
      summary: `course ${target.course.id}: ${courseChangedFields.join(", ")}`,
      apply: async (sql) => {
        await sql`
          update courses
          set
            title = ${source.course!.title},
            description = ${source.course!.description},
            "shortDescription" = ${source.course!.shortDescription},
            "imageUrl" = ${source.course!.imageUrl},
            price = ${source.course!.price},
            duration = ${source.course!.duration},
            certificate_enabled = ${source.course!.certificate_enabled}
          where id = ${target.course!.id}
        `;
      },
    });
  }

  const sourceChaptersByOrder = mapByOrder(source.chapters);
  const targetChaptersByOrder = mapByOrder(target.chapters);

  const sourceLessonsByChapterId = groupByNumberKey(
    source.lessons,
    (lesson) => lesson.chapter_id
  );
  const targetLessonsByChapterId = groupByNumberKey(
    target.lessons,
    (lesson) => lesson.chapter_id
  );
  const sourceQuizzesByChapterId = groupByNumberKey(
    source.quizzes,
    (quiz) => quiz.chapter_id
  );
  const targetQuizzesByChapterId = groupByNumberKey(
    target.quizzes,
    (quiz) => quiz.chapter_id
  );
  const sourceQuestionsByQuizId = groupByNumberKey(
    source.questions,
    (question) => question.quiz_id
  );
  const targetQuestionsByQuizId = groupByNumberKey(
    target.questions,
    (question) => question.quiz_id
  );
  const sourceOptionsByQuestionId = groupByNumberKey(
    source.options,
    (option) => option.question_id
  );
  const targetOptionsByQuestionId = groupByNumberKey(
    target.options,
    (option) => option.question_id
  );

  for (const sourceChapter of source.chapters) {
    const chapterOrder = sourceChapter.order;
    const targetChapter = targetChaptersByOrder.get(chapterOrder);

    if (!targetChapter) {
      blockingDiffs.push({
        entity: "chapter",
        key: `order ${chapterOrder}`,
        reason: "missing in target; would require insert",
      });
      continue;
    }

    const chapterChangedFields = diffFields(targetChapter, sourceChapter, [
      "title",
      "pass_score",
      "order",
    ]);

    if (chapterChangedFields.length > 0) {
      updates.push({
        entity: "chapter",
        id: targetChapter.id,
        summary: `chapter order ${chapterOrder} -> target ${targetChapter.id}: ${chapterChangedFields.join(", ")}`,
        apply: async (sql) => {
          await sql`
            update "Course_Chapters"
            set
              title = ${sourceChapter.title},
              pass_score = ${sourceChapter.pass_score},
              "order" = ${sourceChapter.order}
            where id = ${targetChapter.id}
          `;
        },
      });
    }

    const sourceLessons = sourceLessonsByChapterId.get(sourceChapter.id) ?? [];
    const targetLessons = targetLessonsByChapterId.get(targetChapter.id) ?? [];

    if (sourceLessons.length !== targetLessons.length) {
      blockingDiffs.push({
        entity: "lesson",
        key: `chapter order ${chapterOrder}`,
        reason: `lesson count differs (source=${sourceLessons.length}, target=${targetLessons.length}); would require insert/delete`,
      });
    } else {
      const sourceLessonsByOrder = mapByOrder(sourceLessons);
      const targetLessonsByOrder = mapByOrder(targetLessons);

      for (const sourceLesson of sourceLessons) {
        const lessonOrder = sourceLesson.order ?? -1;
        const targetLesson = targetLessonsByOrder.get(lessonOrder);

        if (!targetLesson) {
          blockingDiffs.push({
            entity: "lesson",
            key: `chapter order ${chapterOrder}, lesson order ${lessonOrder}`,
            reason: "target lesson missing at same order; would require insert/delete",
          });
          continue;
        }

        const changedFields = diffFields(targetLesson, sourceLesson, [
          "title",
          "video_link",
          "duration",
          "is_locked",
          "order",
        ]);

        if (changedFields.length > 0) {
          updates.push({
            entity: "lesson",
            id: targetLesson.id,
            summary: `lesson chapter ${chapterOrder} order ${lessonOrder} -> target ${targetLesson.id}: ${changedFields.join(", ")}`,
            apply: async (sql) => {
              await sql`
                update "Chapter_Videos"
                set
                  title = ${sourceLesson.title},
                  video_link = ${sourceLesson.video_link},
                  duration = ${sourceLesson.duration},
                  is_locked = ${sourceLesson.is_locked},
                  "order" = ${sourceLesson.order}
                where id = ${targetLesson.id}
              `;
            },
          });
        }
      }

      for (const targetLesson of targetLessons) {
        const lessonOrder = targetLesson.order ?? -1;
        if (!sourceLessonsByOrder.has(lessonOrder)) {
          blockingDiffs.push({
            entity: "lesson",
            key: `chapter order ${chapterOrder}, lesson order ${lessonOrder}`,
            reason: "target has extra lesson order not present in source; would require delete",
          });
        }
      }
    }

    const sourceQuizzes = sourceQuizzesByChapterId.get(sourceChapter.id) ?? [];
    const targetQuizzes = targetQuizzesByChapterId.get(targetChapter.id) ?? [];

    if (sourceQuizzes.length !== targetQuizzes.length) {
      blockingDiffs.push({
        entity: "quiz",
        key: `chapter order ${chapterOrder}`,
        reason: `quiz count differs (source=${sourceQuizzes.length}, target=${targetQuizzes.length}); would require insert/delete`,
      });
      continue;
    }

    const sourceQuizzesByOrder = mapByOrder(sourceQuizzes);
    const targetQuizzesByOrder = mapByOrder(targetQuizzes);

    for (const sourceQuiz of sourceQuizzes) {
      const quizOrder = sourceQuiz.order ?? -1;
      const targetQuiz = targetQuizzesByOrder.get(quizOrder);

      if (!targetQuiz) {
        blockingDiffs.push({
          entity: "quiz",
          key: `chapter order ${chapterOrder}, quiz order ${quizOrder}`,
          reason: "target quiz missing at same order; would require insert/delete",
        });
        continue;
      }

      const quizChangedFields = diffFields(targetQuiz, sourceQuiz, [
        "title",
        "duration",
        "order",
      ]);

      if (quizChangedFields.length > 0) {
        updates.push({
          entity: "quiz",
          id: targetQuiz.id,
          summary: `quiz chapter ${chapterOrder} order ${quizOrder} -> target ${targetQuiz.id}: ${quizChangedFields.join(", ")}`,
          apply: async (sql) => {
            await sql`
              update "Quizzes"
              set
                title = ${sourceQuiz.title},
                duration = ${sourceQuiz.duration},
                "order" = ${sourceQuiz.order}
              where id = ${targetQuiz.id}
            `;
          },
        });
      }

      const sourceQuestions = sourceQuestionsByQuizId.get(sourceQuiz.id) ?? [];
      const targetQuestions = targetQuestionsByQuizId.get(targetQuiz.id) ?? [];

      if (sourceQuestions.length !== targetQuestions.length) {
        blockingDiffs.push({
          entity: "question",
          key: `chapter order ${chapterOrder}, quiz order ${quizOrder}`,
          reason: `question count differs (source=${sourceQuestions.length}, target=${targetQuestions.length}); would require insert/delete`,
        });
        continue;
      }

      const sourceQuestionsByOrder = mapByOrder(sourceQuestions);
      const targetQuestionsByOrder = mapByOrder(targetQuestions);

      for (const sourceQuestion of sourceQuestions) {
        const questionOrder = sourceQuestion.order ?? -1;
        const targetQuestion = targetQuestionsByOrder.get(questionOrder);

        if (!targetQuestion) {
          blockingDiffs.push({
            entity: "question",
            key: `chapter order ${chapterOrder}, quiz order ${quizOrder}, question order ${questionOrder}`,
            reason: "target question missing at same order; would require insert/delete",
          });
          continue;
        }

        const questionChangedFields = diffFields(targetQuestion, sourceQuestion, [
          "question_text",
          "question_type",
          "order",
        ]);

        if (questionChangedFields.length > 0) {
          updates.push({
            entity: "question",
            id: targetQuestion.id,
            summary: `question chapter ${chapterOrder} quiz ${quizOrder} order ${questionOrder} -> target ${targetQuestion.id}: ${questionChangedFields.join(", ")}`,
            apply: async (sql) => {
              await sql`
                update "Quiz_Questions"
                set
                  question_text = ${sourceQuestion.question_text},
                  question_type = ${sourceQuestion.question_type},
                  "order" = ${sourceQuestion.order}
                where id = ${targetQuestion.id}
              `;
            },
          });
        }

        const sourceOptions = sourceOptionsByQuestionId.get(sourceQuestion.id) ?? [];
        const targetOptions = targetOptionsByQuestionId.get(targetQuestion.id) ?? [];
        const rebuildOptionSet = () => ({
          entity: "option" as const,
          id: targetQuestion.id,
          summary: `rebuild options for target question ${targetQuestion.id} at chapter ${chapterOrder}, quiz ${quizOrder}, question ${questionOrder}`,
          apply: async (sql: postgres.Sql) => {
            await sql`
              delete from "Quiz_Options"
              where question_id = ${targetQuestion.id}
            `;

            for (const sourceOption of sourceOptions) {
              await sql`
                insert into "Quiz_Options" (
                  question_id,
                  option_text,
                  "question_imgUrl",
                  is_correct,
                  "order"
                ) values (
                  ${targetQuestion.id},
                  ${sourceOption.option_text},
                  ${sourceOption.question_imgUrl},
                  ${sourceOption.is_correct},
                  ${sourceOption.order}
                )
              `;
            }
          },
        });

        if (sourceOptions.length !== targetOptions.length) {
          if (allowOptionRebuild) {
            updates.push(rebuildOptionSet());
          } else {
            blockingDiffs.push({
              entity: "option",
              key: `chapter order ${chapterOrder}, quiz order ${quizOrder}, question order ${questionOrder}`,
              reason: `option count differs (source=${sourceOptions.length}, target=${targetOptions.length}); would require delete/insert`,
            });
          }
          continue;
        }

        const sourceOptionsByOrder = mapByOrder(sourceOptions);
        const targetOptionsByOrder = mapByOrder(targetOptions);
        let rebuiltOptions = false;

        for (const sourceOption of sourceOptions) {
          const optionOrder = sourceOption.order ?? -1;
          const targetOption = targetOptionsByOrder.get(optionOrder);

          if (!targetOption) {
            if (allowOptionRebuild) {
              updates.push(rebuildOptionSet());
              rebuiltOptions = true;
              break;
            }
            blockingDiffs.push({
              entity: "option",
              key: `chapter order ${chapterOrder}, quiz order ${quizOrder}, question order ${questionOrder}, option order ${optionOrder}`,
              reason: "target option missing at same order; would require delete/insert",
            });
            continue;
          }

          const optionChangedFields = diffFields(targetOption, sourceOption, [
            "option_text",
            "question_imgUrl",
            "is_correct",
            "order",
          ]);

          if (optionChangedFields.length > 0) {
            updates.push({
              entity: "option",
              id: targetOption.id,
              summary: `option chapter ${chapterOrder} quiz ${quizOrder} question ${questionOrder} order ${optionOrder} -> target ${targetOption.id}: ${optionChangedFields.join(", ")}`,
              apply: async (sql) => {
                await sql`
                  update "Quiz_Options"
                  set
                    option_text = ${sourceOption.option_text},
                    "question_imgUrl" = ${sourceOption.question_imgUrl},
                    is_correct = ${sourceOption.is_correct},
                    "order" = ${sourceOption.order}
                  where id = ${targetOption.id}
                `;
              },
            });
          }
        }

        if (rebuiltOptions) {
          continue;
        }

        for (const targetOption of targetOptions) {
          const optionOrder = targetOption.order ?? -1;
          if (!sourceOptionsByOrder.has(optionOrder)) {
            if (allowOptionRebuild) {
              updates.push(rebuildOptionSet());
              break;
            }
            blockingDiffs.push({
              entity: "option",
              key: `chapter order ${chapterOrder} quiz order ${quizOrder} question order ${questionOrder} option order ${optionOrder}`,
              reason: "target has extra option order not present in source; would require delete",
            });
          }
        }
      }

      for (const targetQuestion of targetQuestions) {
        const questionOrder = targetQuestion.order ?? -1;
        if (!sourceQuestionsByOrder.has(questionOrder)) {
          blockingDiffs.push({
            entity: "question",
            key: `chapter order ${chapterOrder}, quiz order ${quizOrder}, question order ${questionOrder}`,
            reason: "target has extra question order not present in source; would require delete",
          });
        }
      }
    }

    for (const targetQuiz of targetQuizzes) {
      const quizOrder = targetQuiz.order ?? -1;
      if (!sourceQuizzesByOrder.has(quizOrder)) {
        blockingDiffs.push({
          entity: "quiz",
          key: `chapter order ${chapterOrder}, quiz order ${quizOrder}`,
          reason: "target has extra quiz order not present in source; would require delete",
        });
      }
    }
  }

  for (const targetChapter of target.chapters) {
    if (!sourceChaptersByOrder.has(targetChapter.order)) {
      blockingDiffs.push({
        entity: "chapter",
        key: `order ${targetChapter.order}`,
        reason: "missing in source; would require delete",
      });
    }
  }

  return { updates, blockingDiffs };
}

function summarizeUpdates(updates: UpdateStatement[]) {
  return updates.reduce<Record<string, number>>((acc, update) => {
    acc[update.entity] = (acc[update.entity] ?? 0) + 1;
    return acc;
  }, {});
}

async function main() {
  const params = parseArgs();
  const sourceUrl = requireEnv(params.sourceUrlEnv);
  const targetUrl = requireEnv(params.targetUrlEnv);

  if (sourceUrl === targetUrl) {
    throw new Error(
      `Source and target URLs are identical (${params.sourceUrlEnv} === ${params.targetUrlEnv}). Refusing to continue.`
    );
  }

  const sourceSql = postgres(sourceUrl);
  const targetSql = postgres(targetUrl);

  try {
    const [source, target] = await Promise.all([
      loadCourseShape(sourceSql, params.sourceCourseId),
      loadCourseShape(targetSql, params.targetCourseId),
    ]);

    const plan = buildPlan(source, target, params.allowOptionRebuild);

    console.log(
      JSON.stringify(
        {
          sourceCourseId: params.sourceCourseId,
          targetCourseId: params.targetCourseId,
          mode: params.apply ? "apply" : "dry-run",
          allowOptionRebuild: params.allowOptionRebuild,
          sourceUrlEnv: params.sourceUrlEnv,
          targetUrlEnv: params.targetUrlEnv,
          sourceCounts: {
            chapters: source.chapters.length,
            lessons: source.lessons.length,
            quizzes: source.quizzes.length,
            questions: source.questions.length,
            options: source.options.length,
          },
          targetCounts: {
            chapters: target.chapters.length,
            lessons: target.lessons.length,
            quizzes: target.quizzes.length,
            questions: target.questions.length,
            options: target.options.length,
          },
          progressBefore: target.progress,
          updateSummary: summarizeUpdates(plan.updates),
          blockingDiffs: plan.blockingDiffs,
          sampleUpdates: plan.updates.slice(0, 20).map((update) => update.summary),
        },
        null,
        2
      )
    );

    if (plan.blockingDiffs.length > 0) {
      if (params.apply) {
        throw new Error(
          `Refusing to apply because ${plan.blockingDiffs.length} blocking diff(s) require delete/insert.`
        );
      }
      return;
    }

    if (!params.apply) {
      return;
    }

    await targetSql.begin(async (sql) => {
      for (const update of plan.updates) {
        await update.apply(sql);
      }
    });

    const after = await loadCourseShape(targetSql, params.targetCourseId);

    console.log(
      JSON.stringify(
        {
          appliedUpdates: plan.updates.length,
          progressAfter: after.progress,
          targetCountsAfter: {
            chapters: after.chapters.length,
            lessons: after.lessons.length,
            quizzes: after.quizzes.length,
            questions: after.questions.length,
            options: after.options.length,
          },
        },
        null,
        2
      )
    );
  } finally {
    await Promise.all([sourceSql.end(), targetSql.end()]);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
