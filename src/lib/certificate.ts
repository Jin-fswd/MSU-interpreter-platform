import { db } from "@/lib/db";
import {
  coursesTable,
  userCoursesTable,
  userCertificatesTable,
  userProgressTable,
  chapterVideosTable,
  quizzesTable,
  courseChapterTable,
  usersTable,
  rolesTable,
} from "@/db/schema";
import { eq, and, inArray } from "drizzle-orm";
import { generateCertificatePDF } from "@/lib/pdf-generator";
import { sendCertificateIssuedEmail } from "@/lib/email/certificate-email";

function getCertificateDisplayName(
  firstname: string | null,
  lastname: string | null,
  email: string,
  certificateName?: string | null
) {
  if (certificateName && certificateName.trim()) {
    return certificateName.trim();
  }

  const firstName = firstname || "";
  const lastName = lastname || "";
  const fullName = `${firstName} ${lastName}`.trim();

  // 한글이 포함된 경우 이메일 로컬 부분 사용
  if (/[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/.test(fullName)) {
    return email.split("@")[0] || "Certificate Holder";
  }

  return fullName || "Certificate Holder";
}

/** PDF Date of Issue (MM/DD/YYYY, zero-padded). */
function formatCertificateIssueDate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const y = d.getFullYear();
  return `${m}/${day}/${y}`;
}

// 수료증 발급 자격 체크
export async function checkCertificateEligibility(
  userId: number,
  courseId: number,
  userEmail?: string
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
        reason: "This course does not support certificate issuance.",
      };
    }

    // 2. 사용자 권한 확인 (관리자인지 체크)
    let isAdmin = false;
    if (userEmail) {
      try {
        const user = await db
          .select({ role_id: usersTable.role_id })
          .from(usersTable)
          .where(eq(usersTable.email, userEmail))
          .limit(1);

        if (user[0]) {
          // role_id가 1이면 admin (roles 테이블 확인 필요)
          const role = await db
            .select({ name: rolesTable.name })
            .from(rolesTable)
            .where(eq(rolesTable.id, user[0].role_id))
            .limit(1);

          isAdmin = role[0]?.name === "admin";
        }
      } catch (error) {
        console.log("Could not check user role:", error);
      }
    }

    // 3. 사용자가 이 코스에 등록되어 있는지 체크 (관리자는 제외)
    let userCourse;
    if (!isAdmin) {
      userCourse = await db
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
          reason: "You are not enrolled in this course.",
        };
      }
    } else {
      // 관리자의 경우 가상의 userCourse 생성
      userCourse = [{ id: -1 }]; // 임시 ID
    }

    // 4. 이미 수료증이 발급되었는지 체크 (관리자가 아닌 경우만)
    if (!isAdmin) {
      const existingCertificate = await db
        .select()
        .from(userCertificatesTable)
        .where(eq(userCertificatesTable.user_course_id, userCourse[0].id))
        .limit(1);

      if (existingCertificate[0]) {
        return {
          eligible: false,
          reason: "Certificate has already been issued.",
          certificateUrl: existingCertificate[0].certificate_url,
          certificateId: existingCertificate[0].CIN,
        };
      }
    }

    // 5. 코스의 모든 비디오와 퀴즈 가져오기
    const allVideos = await db
      .select({ id: chapterVideosTable.id })
      .from(chapterVideosTable)
      .innerJoin(
        courseChapterTable,
        eq(chapterVideosTable.chapter_id, courseChapterTable.id)
      )
      .where(eq(courseChapterTable.course_id, courseId));

    const allQuizzes = await db
      .select({ id: quizzesTable.id })
      .from(quizzesTable)
      .innerJoin(
        courseChapterTable,
        eq(quizzesTable.chapter_id, courseChapterTable.id)
      )
      .where(eq(courseChapterTable.course_id, courseId));

    console.log("All videos for course:", allVideos.map((v) => v.id));
    console.log("All quizzes for course:", allQuizzes.map((q) => q.id));

    const totalItems = allVideos.length + allQuizzes.length;
    if (totalItems === 0) {
      return {
        eligible: false,
        reason: "This course does not have any learning content.",
      };
    }

    // 6. 사용자가 완료한 비디오/퀴즈 체크 (passed = 1)
    const videoIds = allVideos.map((v) => v.id);
    const quizIds = allQuizzes.map((q) => q.id);

    // NOTE: inArray([], ...) can throw/produce invalid SQL on some drivers.
    // Guard empty lists so quiz-only/video-only courses are handled safely.
    const completedVideos =
      videoIds.length > 0
        ? await db
            .selectDistinct({ lesson_id: userProgressTable.lesson_id })
            .from(userProgressTable)
            .where(
              and(
                eq(userProgressTable.user_id, userId),
                eq(userProgressTable.passed, 1),
                inArray(userProgressTable.lesson_id, videoIds)
              )
            )
        : [];

    const completedQuizzes =
      quizIds.length > 0
        ? await db
            .selectDistinct({ quiz_id: userProgressTable.quiz_id })
            .from(userProgressTable)
            .where(
              and(
                eq(userProgressTable.user_id, userId),
                eq(userProgressTable.passed, 1),
                inArray(userProgressTable.quiz_id, quizIds)
              )
            )
        : [];

    console.log(
      "Completed videos:",
      completedVideos.map((v) => ({ lessonId: v.lesson_id }))
    );
    console.log(
      "Completed quizzes:",
      completedQuizzes.map((q) => ({ quizId: q.quiz_id }))
    );

    const completedItems = completedVideos.length + completedQuizzes.length;
    const completionRate = completedItems / totalItems;
    const isAllCompleted = completionRate === 1;

    console.log("Certificate eligibility check:", {
      courseId,
      userId,
      userEmail,
      isAdmin,
      allVideosCount: allVideos.length,
      allQuizzesCount: allQuizzes.length,
      completedVideosCount: completedVideos.length,
      completedQuizzesCount: completedQuizzes.length,
      completionRate,
      isAllCompleted,
      certificateEnabled: course[0].certificate_enabled,
    });

    // 관리자의 경우 수료증 기능을 비활성화
    if (isAdmin) {
      return {
        eligible: false,
        reason: "Administrators cannot receive certificates.",
        isAdmin: true,
      };
    }

    return {
      eligible: isAllCompleted,
      reason: isAllCompleted
        ? "Certificate issuance conditions are met."
        : `${completedItems}/${totalItems} course items completed. Complete all videos and quizzes.`,
      completionRate,
      completedCount: completedItems,
      totalCount: totalItems,
      userCourseId: userCourse[0].id,
    };
  } catch (error) {
    console.error("Certificate eligibility check error:", error);
    return {
      eligible: false,
      reason:
        "An error occurred while checking certificate issuance conditions.",
    };
  }
}

// 수료증 발급
export async function issueCertificate(
  userId: number,
  courseId: number,
  certificateName?: string
) {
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
      throw new Error("Could not find user or course information.");
    }

    console.log("User data for certificate:", {
      firstname: user[0].firstname,
      lastname: user[0].lastname,
      email: user[0].email,
      certificateName: certificateName,
    });

    // 3. CIN (Certificate Identification Number) 생성
    const CIN = generateCIN(userId, courseId);

    // 4. 수료증에 표시할 이름 결정
    const normalizedCertificateName = certificateName?.trim() || null;
    const displayName = getCertificateDisplayName(
      user[0].firstname,
      user[0].lastname,
      user[0].email,
      normalizedCertificateName
    );

    // 5. PDF 수료증 생성
    const now = new Date();
    const completionDate = formatCertificateIssueDate(now);

    const certificateUrl = await generateCertificatePDF({
      userName: displayName,
      userEmail: user[0].email,
      courseName: course[0].title,
      completionDate,
      CIN,
    });

    // 6. DB에 수료증 정보 저장
    const certificate = await db
      .insert(userCertificatesTable)
      .values({
        user_course_id: eligibility.userCourseId!,
        CIN,
        certificate_url: certificateUrl,
        certificate_name: normalizedCertificateName,
      })
      .returning();

    await sendCertificateIssuedEmail({
      courseId,
      to: user[0].email,
      variables: {
        userName: displayName,
        courseTitle: course[0].title,
        certificateUrl,
        issuedDate: completionDate,
        certificateName: displayName,
        cin: CIN,
      },
    });

    return {
      success: true,
      certificate: certificate[0],
      certificateUrl,
      CIN,
      displayName,
    };
  } catch (error) {
    console.error("Certificate issuance error:", error);
    throw error;
  }
}

// 관리자 수료증 재발급 (기존 CIN 유지)
export async function reissueCertificateByAdmin(
  certificateId: number,
  certificateName?: string
) {
  try {
    const targetCertificate = await db
      .select({
        id: userCertificatesTable.id,
        CIN: userCertificatesTable.CIN,
        userCourseId: userCertificatesTable.user_course_id,
        userEmail: usersTable.email,
        firstname: usersTable.firstname,
        lastname: usersTable.lastname,
        courseId: coursesTable.id,
        courseName: coursesTable.title,
      })
      .from(userCertificatesTable)
      .innerJoin(
        userCoursesTable,
        eq(userCertificatesTable.user_course_id, userCoursesTable.id)
      )
      .innerJoin(usersTable, eq(userCoursesTable.user_id, usersTable.id))
      .innerJoin(coursesTable, eq(userCoursesTable.course_id, coursesTable.id))
      .where(eq(userCertificatesTable.id, certificateId))
      .limit(1);

    if (!targetCertificate[0]) {
      throw new Error("Certificate not found.");
    }

    const cert = targetCertificate[0];
    const normalizedCertificateName = certificateName?.trim() || null;
    const displayName = getCertificateDisplayName(
      cert.firstname,
      cert.lastname,
      cert.userEmail,
      normalizedCertificateName
    );

    const now = new Date();
    const completionDate = formatCertificateIssueDate(now);

    const certificateUrl = await generateCertificatePDF({
      userName: displayName,
      userEmail: cert.userEmail,
      courseName: cert.courseName,
      completionDate,
      CIN: cert.CIN,
      fileVersion: Date.now().toString(),
    });

    const issuedDate = now.toISOString();

    await db
      .update(userCertificatesTable)
      .set({
        certificate_url: certificateUrl,
        certificate_name: normalizedCertificateName,
        issued_date: issuedDate,
      })
      .where(eq(userCertificatesTable.id, cert.id));

    await sendCertificateIssuedEmail({
      courseId: cert.courseId,
      to: cert.userEmail,
      variables: {
        userName: displayName,
        courseTitle: cert.courseName,
        certificateUrl,
        issuedDate: completionDate,
        certificateName: displayName,
        cin: cert.CIN,
      },
    });

    return {
      success: true,
      certificateId: cert.id,
      CIN: cert.CIN,
      certificateUrl,
      displayName,
      issuedDate,
      certificateName: normalizedCertificateName,
    };
  } catch (error) {
    console.error("Certificate reissuance error:", error);
    throw error;
  }
}

// CIN 생성 함수
function generateCIN(userId: number, courseId: number): string {
  const timestamp = Date.now().toString(36);
  const userPart = userId.toString(36).padStart(3, "0");
  const coursePart = courseId.toString(36).padStart(3, "0");
  return `MSU-${userPart}-${coursePart}-${timestamp}`.toUpperCase();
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
      // 3. 자동으로 수료증 발급 (certificateName 없이)
      // 자동 발급의 경우 기존 이름 로직 사용
      return await issueCertificate(userId, courseInfo[0].courseId);
    }

    return null;
  } catch (error) {
    console.error("Auto certificate check error:", error);
    return null;
  }
}
