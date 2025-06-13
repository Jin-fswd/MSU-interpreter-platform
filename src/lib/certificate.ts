import { db } from "@/lib/db";
import {
  coursesTable,
  userCoursesTable,
  userCertificatesTable,
  userProgressTable,
  chapterVideosTable,
  courseChapterTable,
  usersTable,
} from "@/db/schema";
import { eq, and, inArray } from "drizzle-orm";
import { generateCertificatePDF } from "./pdf-generator.js";

// 수료증 발급 자격 체크
export async function checkCertificateEligibility(
  userId: number,
  courseId: number
) {
  try {
    // 1. 코스가 수료증 발급 가능한지 체크
    const course = await db
      .select()
      .from(coursesTable)
      .where(eq(coursesTable.id, courseId))
      .limit(1);

    if (!course[0] || !course[0].certificate_enabled) {
      return {
        eligible: false,
        reason: "이 코스는 수료증 발급이 지원되지 않습니다.",
      };
    }

    // 2. 사용자가 이 코스에 등록되어 있는지 체크
    const userCourse = await db
      .select()
      .from(userCoursesTable)
      .where(
        and(
          eq(userCoursesTable.user_id, userId),
          eq(userCoursesTable.course_id, courseId)
        )
      )
      .limit(1);

    if (!userCourse[0]) {
      return {
        eligible: false,
        reason: "이 코스에 등록되어 있지 않습니다.",
      };
    }

    // 3. 이미 수료증이 발급되었는지 체크
    const existingCertificate = await db
      .select()
      .from(userCertificatesTable)
      .where(eq(userCertificatesTable.user_course_id, userCourse[0].id))
      .limit(1);

    if (existingCertificate[0]) {
      return {
        eligible: false,
        reason: "이미 수료증이 발급되었습니다.",
        certificateUrl: existingCertificate[0].certificate_url,
        certificateId: existingCertificate[0].CIN,
      };
    }

    // 4. 코스의 모든 비디오 가져오기
    const allVideos = await db
      .select({ id: chapterVideosTable.id })
      .from(chapterVideosTable)
      .innerJoin(
        courseChapterTable,
        eq(chapterVideosTable.chapter_id, courseChapterTable.id)
      )
      .where(eq(courseChapterTable.course_id, courseId));

    if (allVideos.length === 0) {
      return {
        eligible: false,
        reason: "이 코스에는 비디오가 없습니다.",
      };
    }

    // 5. 사용자가 완료한 비디오 체크 (passed = 1)
    const completedVideos = await db
      .select()
      .from(userProgressTable)
      .where(
        and(
          eq(userProgressTable.user_id, userId),
          eq(userProgressTable.passed, 1),
          inArray(
            userProgressTable.lesson_id,
            allVideos.map((v) => v.id)
          )
        )
      );

    const completionRate = completedVideos.length / allVideos.length;
    const isAllCompleted = completionRate === 1;

    return {
      eligible: isAllCompleted,
      reason: isAllCompleted
        ? "수료증 발급 조건을 만족합니다."
        : `${completedVideos.length}/${allVideos.length} 비디오 완료. 모든 비디오를 완료해야 합니다.`,
      completionRate,
      completedCount: completedVideos.length,
      totalCount: allVideos.length,
      userCourseId: userCourse[0].id,
    };
  } catch (error) {
    console.error("Certificate eligibility check error:", error);
    return {
      eligible: false,
      reason: "수료증 발급 조건 확인 중 오류가 발생했습니다.",
    };
  }
}

// 수료증 발급
export async function issueCertificate(userId: number, courseId: number) {
  try {
    // 1. 발급 자격 재확인
    const eligibility = await checkCertificateEligibility(userId, courseId);

    if (!eligibility.eligible) {
      throw new Error(eligibility.reason);
    }

    // 2. 사용자 및 코스 정보 가져오기
    const [user, course] = await Promise.all([
      db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1),
      db
        .select()
        .from(coursesTable)
        .where(eq(coursesTable.id, courseId))
        .limit(1),
    ]);

    if (!user[0] || !course[0]) {
      throw new Error("사용자 또는 코스 정보를 찾을 수 없습니다.");
    }

    // 3. CIN (Certificate Identification Number) 생성
    const CIN = generateCIN(userId, courseId);

    // 4. PDF 수료증 생성
    const certificateUrl = await generateCertificatePDF({
      userName: `${user[0].firstname} ${user[0].lastname}`,
      userEmail: user[0].email,
      courseName: course[0].title,
      completionDate: new Date().toISOString().split("T")[0],
      CIN,
    });

    // 5. DB에 수료증 정보 저장
    const certificate = await db
      .insert(userCertificatesTable)
      .values({
        user_course_id: eligibility.userCourseId!,
        CIN,
        certificate_url: certificateUrl,
      })
      .returning();

    return {
      success: true,
      certificate: certificate[0],
      certificateUrl,
      CIN,
    };
  } catch (error) {
    console.error("Certificate issuance error:", error);
    throw error;
  }
}

// CIN 생성 함수
function generateCIN(userId: number, courseId: number): string {
  const timestamp = Date.now().toString(36);
  const userPart = userId.toString(36).padStart(3, "0");
  const coursePart = courseId.toString(36).padStart(3, "0");
  return `UTIP-${userPart}-${coursePart}-${timestamp}`.toUpperCase();
}

// 자동 수료증 발급 체크 (비디오 완료시 호출)
export async function autoCheckAndIssueCertificate(
  userId: number,
  lessonId: number
) {
  try {
    // 1. 해당 비디오가 속한 코스 찾기
    const courseInfo = await db
      .select({ courseId: courseChapterTable.course_id })
      .from(chapterVideosTable)
      .innerJoin(
        courseChapterTable,
        eq(chapterVideosTable.chapter_id, courseChapterTable.id)
      )
      .where(eq(chapterVideosTable.id, lessonId))
      .limit(1);

    if (!courseInfo[0]) return null;

    // 2. 수료증 발급 자격 체크
    const eligibility = await checkCertificateEligibility(
      userId,
      courseInfo[0].courseId
    );

    if (eligibility.eligible) {
      // 3. 자동으로 수료증 발급
      return await issueCertificate(userId, courseInfo[0].courseId);
    }

    return null;
  } catch (error) {
    console.error("Auto certificate check error:", error);
    return null;
  }
}
