"use server";

import { db } from "@/lib/db";
import { eq, and, asc, desc } from "drizzle-orm";
import {
  coursesTable,
  userCoursesTable,
  usersTable,
  courseChapterTable,
  chapterVideosTable,
  courseTagsTable,
  tagsTable,
  quizzesTable,
  quizQuestionsTable,
  quizOptions,
} from "../schema";
import { inArray } from "drizzle-orm";

export async function getAllCourses() {
  try {
    const courses = await db
      .select()
      .from(coursesTable)
      .where(eq(coursesTable.is_active, 1))
      .orderBy(desc(coursesTable.id));

    return courses;
  } catch (error) {
    console.error("Error fetching Courses", error);
    return [];
  }
}

export async function getCourseById(courseId: number) {
  try {
    const course = await db
      .select()
      .from(coursesTable)
      .where(and(eq(coursesTable.id, courseId), eq(coursesTable.is_active, 1)));

    return course;
  } catch (error) {
    console.error("Error fetching Course", error);
    return [];
  }
}

// 챕터, 레슨, 퀴즈 다 가져옴.
export async function getChaptersWithContent(courseId: number) {
  try {
    const chapters = await db
      .select()
      .from(courseChapterTable)
      .where(eq(courseChapterTable.course_id, courseId))
      .orderBy(asc(courseChapterTable.order), asc(courseChapterTable.id));

    const chaptersWithContent = await Promise.all(
      chapters.map(async (chapter) => {
        const lessons = await db
          .select()
          .from(chapterVideosTable)
          .where(eq(chapterVideosTable.chapter_id, chapter.id))
          .orderBy(asc(chapterVideosTable.order));

        const quizzes = await db
          .select()
          .from(quizzesTable)
          .where(eq(quizzesTable.chapter_id, chapter.id))
          .orderBy(asc(quizzesTable.order));

        return {
          ...chapter,
          lessons,
          quizzes,
        };
      })
    );

    return chaptersWithContent;
  } catch (error) {
    console.error("Error fetching chapters with content:", error);
    return [];
  }
}

export async function getChaptersWithFullQuizContent(courseId: number) {
  try {
    const chapters = await db
      .select()
      .from(courseChapterTable)
      .where(eq(courseChapterTable.course_id, courseId))
      .orderBy(asc(courseChapterTable.order), asc(courseChapterTable.id));

    if (chapters.length === 0) {
      return [];
    }

    const chapterIds = chapters.map((chapter) => chapter.id);

    const [lessons, quizzes] = await Promise.all([
      db
        .select()
        .from(chapterVideosTable)
        .where(inArray(chapterVideosTable.chapter_id, chapterIds))
        .orderBy(asc(chapterVideosTable.order), asc(chapterVideosTable.id)),
      db
        .select()
        .from(quizzesTable)
        .where(inArray(quizzesTable.chapter_id, chapterIds))
        .orderBy(asc(quizzesTable.order), asc(quizzesTable.id)),
    ]);

    const quizIds = quizzes.map((quiz) => quiz.id);
    const questions =
      quizIds.length > 0
        ? await db
            .select()
            .from(quizQuestionsTable)
            .where(inArray(quizQuestionsTable.quiz_id, quizIds))
            .orderBy(asc(quizQuestionsTable.order), asc(quizQuestionsTable.id))
        : [];

    const questionIds = questions.map((question) => question.id);
    const options =
      questionIds.length > 0
        ? await db
            .select()
            .from(quizOptions)
            .where(inArray(quizOptions.question_id, questionIds))
            .orderBy(asc(quizOptions.order), asc(quizOptions.id))
        : [];

    const lessonsByChapterId = new Map<number, typeof lessons>();
    for (const lesson of lessons) {
      const existing = lessonsByChapterId.get(lesson.chapter_id) ?? [];
      existing.push(lesson);
      lessonsByChapterId.set(lesson.chapter_id, existing);
    }

    const quizzesByChapterId = new Map<number, typeof quizzes>();
    for (const quiz of quizzes) {
      const existing = quizzesByChapterId.get(quiz.chapter_id) ?? [];
      existing.push(quiz);
      quizzesByChapterId.set(quiz.chapter_id, existing);
    }

    const questionsByQuizId = new Map<number, typeof questions>();
    for (const question of questions) {
      const existing = questionsByQuizId.get(question.quiz_id) ?? [];
      existing.push(question);
      questionsByQuizId.set(question.quiz_id, existing);
    }

    const optionsByQuestionId = new Map<number, typeof options>();
    for (const option of options) {
      const existing = optionsByQuestionId.get(option.question_id) ?? [];
      existing.push(option);
      optionsByQuestionId.set(option.question_id, existing);
    }

    return chapters.map((chapter) => ({
      ...chapter,
      lessons: lessonsByChapterId.get(chapter.id) ?? [],
      quizzes: (quizzesByChapterId.get(chapter.id) ?? []).map((quiz) => ({
        ...quiz,
        questions: (questionsByQuizId.get(quiz.id) ?? []).map((question) => ({
          ...question,
          options: optionsByQuestionId.get(question.id) ?? [],
        })),
      })),
    }));
  } catch (error) {
    console.error("Error fetching full chapter content:", error);
    return [];
  }
}

export async function getTagsByCourseId(courseId: number) {
  try {
    const courseTags = await db
      .select()
      .from(courseTagsTable)
      .where(eq(courseTagsTable.course_id, courseId));

    const tagPromises = courseTags.map((courseTag) =>
      db.select().from(tagsTable).where(eq(tagsTable.id, courseTag.tag_id))
    );

    const tagResults = await Promise.all(tagPromises);

    // tagResults는 2차원 배열이므로 flat 처리
    const tags = tagResults.flat();

    return tags;
  } catch (error) {
    console.error("Error fetching tags by course ID", error);
    return [];
  }
}

export async function getAllCoursesWithPurchaseStatus(email: string) {
  try {
    const courses = await db
      .select()
      .from(coursesTable)
      .where(eq(coursesTable.is_active, 1))
      .orderBy(desc(coursesTable.id));

    const user = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email));

    if (!user.length) {
      return courses.map((course) => ({
        ...course,
        isPurchased: false,
      }));
    }

    // 유저가 구매한 코스 ID만 가져오기
    const purchased = await db
      .select({ course_id: userCoursesTable.course_id })
      .from(userCoursesTable)
      .where(eq(userCoursesTable.user_id, user[0].id));

    const purchasedCourseIds = new Set(purchased.map((p) => p.course_id));

    // 각 코스에 purchased 여부 추가
    const coursesWithStatus = courses.map((course) => ({
      ...course,
      isPurchased: purchasedCourseIds.has(course.id),
    }));

    return coursesWithStatus;
  } catch (error) {
    console.error("Error fetching courses with purchase status", error);
    return [];
  }
}

export async function getChapterByCourseId(courseId: number) {
  try {
    const chapters = await db
      .select()
      .from(courseChapterTable)
      .where(eq(courseChapterTable.course_id, courseId));

    return chapters;
  } catch (error) {
    console.error("Error fetching chapters", error);
    return [];
  }
}

export async function getLessonByChapterId(chapterId: number) {
  try {
    const lessons = await db
      .select()
      .from(chapterVideosTable)
      .where(eq(chapterVideosTable.chapter_id, chapterId));

    console.log(lessons);

    return lessons;
  } catch (error) {
    console.error("Error fetching Lessons", error);
    return [];
  }
}

export async function getQuizWithQuestionsAndOptions(quizId: number) {
  // 먼저 quiz 자체를 가져옴
  const [quiz] = await db
    .select()
    .from(quizzesTable)
    .where(eq(quizzesTable.id, quizId));

  if (!quiz) return null;

  // quiz에 속한 question들을 가져옴
  const questions = await db
    .select()
    .from(quizQuestionsTable)
    .where(eq(quizQuestionsTable.quiz_id, quizId))
    .orderBy(asc(quizQuestionsTable.order), asc(quizQuestionsTable.id));

  // 각 question에 대한 옵션들을 가져옴
  const optionsList = await Promise.all(
    questions.map((q) =>
      db
        .select()
        .from(quizOptions)
        .where(eq(quizOptions.question_id, q.id))
        .orderBy(asc(quizOptions.order), asc(quizOptions.id))
    )
  );

  // quiz info + 질문 + 옵션을 함께 리턴
  return {
    ...quiz, // 여기 duration 포함
    questions: questions.map((q, idx) => ({
      ...q,
      options: optionsList[idx],
    })),
  };
}

export async function getCoursesByIds(courseIds: number[]) {
  console.log(typeof courseIds);
  try {
    const courses = await db
      .select()
      .from(coursesTable)
      .where(
        and(inArray(coursesTable.id, courseIds), eq(coursesTable.is_active, 1))
      );
    return courses;
  } catch (error) {
    console.error("Error fetching courses by IDs", error);
    return [];
  }
}

export async function checkUserBoughtCourse(
  courseId: number,
  userEmail: string
) {
  try {
    const user = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, userEmail));

    if (!user || user.length === 0) {
      console.warn("User not found with email:", userEmail);
      return false;
    }

    const purchased = await db
      .select()
      .from(userCoursesTable)
      .where(
        and(
          eq(userCoursesTable.user_id, user[0].id),
          eq(userCoursesTable.course_id, courseId)
        )
      );

    return purchased.length > 0;
  } catch (error) {
    console.error("Error checking user course purchase:", error);
    return false;
  }
}

// 관리자용: 모든 코스 조회 (삭제된 것 포함)
export async function getAllCoursesForAdmin() {
  try {
    const courses = await db
      .select()
      .from(coursesTable)
      .orderBy(desc(coursesTable.id));
    return courses;
  } catch (error) {
    console.error("Error fetching all courses for admin", error);
    return [];
  }
}

// 관리자용: 삭제된 코스만 조회
export async function getDeletedCourses() {
  try {
    const courses = await db
      .select()
      .from(coursesTable)
      .where(eq(coursesTable.is_active, 0))
      .orderBy(desc(coursesTable.id));
    return courses;
  } catch (error) {
    console.error("Error fetching deleted courses", error);
    return [];
  }
}
