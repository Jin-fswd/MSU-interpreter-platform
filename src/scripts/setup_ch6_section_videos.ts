import "dotenv/config";
import { db } from "../lib/db";
import {
  chapterVideosTable,
  courseChapterTable,
  quizzesTable,
  userProgressTable,
} from "../db/schema";
import { and, asc, eq, inArray } from "drizzle-orm";

type SectionPlan = {
  title: string;
  links: string[];
};

const COURSE_IDS = [5, 6];

const SECTION_PLANS: SectionPlan[] = [
  {
    title: "Overview (Chp 1)",
    links: ["https://youtu.be/uBGl2BujkPQ?si=Rce3TozfNcAsU9cE"],
  },
  {
    title: "Integumentary System (Chp 5)",
    links: [
      "https://youtu.be/Orumw-PyNjw?si=OpHyWhOwpZSk52Pr",
      "https://youtu.be/EN-x-zXXVwQ?si=Id3V39bXf6H3ZXDn",
    ],
  },
  {
    title: "Musculoskeletal System (Chp 6-11)",
    links: [
      "https://youtu.be/rDGqkMHPDqE?si=DmRhUB0L32sgW4CR",
      "https://youtu.be/DLxYDoN634c?si=3YTlx_nf3UZ3rXTD",
      "https://youtu.be/I80Xx7pA9hQ?si=RPJfZSFGagVVlbLS",
    ],
  },
  {
    title: "Nervous System (Chp 12-16)",
    links: [
      "https://youtu.be/qPix_X-9t7E?si=3nqx4nHqGY_EiDiY",
      "https://youtu.be/OZG8M_ldA1M?si=dFEtr98WfJEwk-vs",
      "https://youtu.be/VitFvNvRIIY?si=zkZFQh2vxN9JR0vA",
      "https://youtu.be/q8NtmDrb_qo?si=HVezqUN5dOXLbbk4",
      "https://youtu.be/QY9NTVh-Awo?si=H3q0I4VIcg1i-VyR",
      "https://youtu.be/71pCilo8k4M?si=xEnopk_HuUJmgLuz",
      "https://youtu.be/0IDgBlCHVsA?si=2KybwYDClUz1czlK",
      "https://youtu.be/qqU-VjqjczE?si=vfuqhQZ8xH9jjuOS",
    ],
  },
  {
    title: "Endocrine System (Chp 17)",
    links: [
      "https://youtu.be/eWHH9je2zG4?si=Lhuq6pHovM2lEMmE",
      "https://youtu.be/SCV_m91mN-Q?si=hjAt0IE6zgBaxLf6",
    ],
  },
  {
    title: "Cardiovascular System (Chp 18-20)",
    links: [
      "https://youtu.be/X9ZZ6tcxArI?si=q9ypuGgDxIxZDmKX",
      "https://youtu.be/v43ej5lCeBo?si=4WehlmeFkfPURt8K",
      "https://youtu.be/ZVklPwGALpI?si=V9lSZI4OBjtQDYm3",
    ],
  },
  {
    title: "Immune System (Chp 21)",
    links: [
      "https://youtu.be/GIJK3dwCWCw?si=Os_p28wEHQpFtV09",
      "https://youtu.be/2DFN4IBZ3rI?si=5JMVISfKF95WsUgk",
      "https://youtu.be/rd2cf5hValM?si=YUyPiyQW4AoCr4bt",
    ],
  },
  {
    title: "Respiratory System (Chp 22)",
    links: [
      "https://youtu.be/bHZsvBdUC2I?si=TvBDKUym1i6dMkL2",
      "https://youtu.be/Cqt4LjHnMEA?si=rUQxbH6jvz3kxJOS",
    ],
  },
  {
    title: "Digestive System (Chp 23)",
    links: [
      "https://youtu.be/yIoTRGfcMqM?si=GHHHGlTyn42ULHUX",
      "https://youtu.be/pqgcEIaXGME?si=xU0gbSTTrCmzriiM",
      "https://youtu.be/jGme7BRkpuQ?si=e4zs9Wl7LVZbxt-O",
    ],
  },
  {
    title: "Urinary System (Chp 25)",
    links: [
      "https://youtu.be/l128tW1H5a8?si=DkzOolMuFOd2zC7j",
      "https://youtu.be/DlqyyyvTI3k?si=KtUB7u2t6cyxhNCz",
    ],
  },
  {
    title: "Reproductive System (Chp 27-28)",
    links: [
      "https://youtu.be/RFDatCchpus?si=EpHXc-h7BWBsHoF1",
      "https://youtu.be/-XQcnO4iX_U?si=CiDzyF94F2kj_v-W",
      "https://youtu.be/SUdAEGXLO-8?si=QTE5Bne2bROcx9dF",
      "https://youtu.be/BtsSbZ85yiQ?si=5ZpS1ZhD703TgFER",
    ],
  },
];

const QUIZ_ORDER_MAP = new Map<number, number>([
  [3, 3],
  [4, 4],
  [6, 7],
  [7, 8],
  [9, 12],
  [10, 13],
  [12, 22],
  [13, 23],
  [15, 26],
  [16, 27],
  [18, 31],
  [19, 32],
  [21, 36],
  [22, 37],
  [24, 40],
  [25, 41],
  [27, 45],
  [28, 46],
  [30, 49],
  [31, 50],
  [33, 55],
  [34, 56],
]);

async function upsertChapter6(courseId: number) {
  const [chapter] = await db
    .select()
    .from(courseChapterTable)
    .where(and(eq(courseChapterTable.course_id, courseId), eq(courseChapterTable.order, 6)));

  if (!chapter) {
    throw new Error(`courseId=${courseId}: chapter order 6 not found`);
  }

  const existingLessons = await db
    .select()
    .from(chapterVideosTable)
    .where(eq(chapterVideosTable.chapter_id, chapter.id))
    .orderBy(asc(chapterVideosTable.order), asc(chapterVideosTable.id));

  const byTitle = new Map(existingLessons.map((lesson) => [lesson.title, lesson]));
  const desiredTitles = new Set<string>();

  let order = 1;
  const howToStudyTitle = "6.1.1 How to Study";
  desiredTitles.add(howToStudyTitle);
  const existingHowToStudy = byTitle.get(howToStudyTitle);

  if (existingHowToStudy) {
    await db
      .update(chapterVideosTable)
      .set({
        order,
        is_locked: 0,
      })
      .where(eq(chapterVideosTable.id, existingHowToStudy.id));
  }
  order += 1;

  for (const section of SECTION_PLANS) {
    for (let i = 0; i < section.links.length; i += 1) {
      const numberedTitle = `${section.title} 1-${i + 1}`;
      desiredTitles.add(numberedTitle);

      // Reuse existing unsuffixed row for first item so IDs remain stable.
      const existingExact = byTitle.get(numberedTitle);
      const existingUnsuffixed = i === 0 ? byTitle.get(section.title) : undefined;
      const existing = existingExact ?? existingUnsuffixed;

      if (existing) {
        await db
          .update(chapterVideosTable)
          .set({
            title: numberedTitle,
            video_link: section.links[i],
            order,
            duration: 0,
            is_locked: 1,
          })
          .where(eq(chapterVideosTable.id, existing.id));
      } else {
        await db.insert(chapterVideosTable).values({
          chapter_id: chapter.id,
          title: numberedTitle,
          video_link: section.links[i],
          duration: 0,
          is_locked: 1,
          order,
        });
      }

      order += 1;
    }
  }

  // Remove stale section rows no longer part of desired naming.
  const refreshedLessons = await db
    .select()
    .from(chapterVideosTable)
    .where(eq(chapterVideosTable.chapter_id, chapter.id));

  const staleLessons = refreshedLessons.filter((lesson) => {
    if (desiredTitles.has(lesson.title)) return false;
    if (lesson.title === howToStudyTitle) return false;
    return SECTION_PLANS.some((s) => lesson.title.startsWith(s.title));
  });

  if (staleLessons.length > 0) {
    const staleIds = staleLessons.map((lesson) => lesson.id);
    await db
      .delete(userProgressTable)
      .where(inArray(userProgressTable.lesson_id, staleIds));
    await db.delete(chapterVideosTable).where(inArray(chapterVideosTable.id, staleIds));
  }

  const quizzes = await db
    .select()
    .from(quizzesTable)
    .where(eq(quizzesTable.chapter_id, chapter.id))
    .orderBy(asc(quizzesTable.order), asc(quizzesTable.id));

  for (const quiz of quizzes) {
    const target = QUIZ_ORDER_MAP.get(quiz.order ?? -1);
    if (target && target !== quiz.order) {
      await db.update(quizzesTable).set({ order: target }).where(eq(quizzesTable.id, quiz.id));
    }
  }

  const finalLessons = await db
    .select({
      id: chapterVideosTable.id,
      title: chapterVideosTable.title,
      order: chapterVideosTable.order,
      video_link: chapterVideosTable.video_link,
    })
    .from(chapterVideosTable)
    .where(eq(chapterVideosTable.chapter_id, chapter.id))
    .orderBy(asc(chapterVideosTable.order), asc(chapterVideosTable.id));

  const finalQuizzes = await db
    .select({
      id: quizzesTable.id,
      order: quizzesTable.order,
    })
    .from(quizzesTable)
    .where(eq(quizzesTable.chapter_id, chapter.id))
    .orderBy(asc(quizzesTable.order), asc(quizzesTable.id));

  return {
    courseId,
    chapterId: chapter.id,
    lessonCount: finalLessons.length,
    quizCount: finalQuizzes.length,
    lessonPreview: finalLessons.slice(0, 12),
    lessonTail: finalLessons.slice(-10),
    quizOrders: finalQuizzes.map((q) => q.order),
  };
}

async function main() {
  const results = [];
  for (const courseId of COURSE_IDS) {
    results.push(await upsertChapter6(courseId));
  }
  console.log(JSON.stringify({ ok: true, results }, null, 2));
}

main().catch((error) => {
  console.error("Failed:", error);
  process.exit(1);
});

