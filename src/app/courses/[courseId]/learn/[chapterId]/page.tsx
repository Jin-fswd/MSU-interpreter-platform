"use client";

import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { useParams, useSearchParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Lesson } from "@/db/schema";
import { ChapterWithContent } from "@/types/ChapterWContent";
import { checkUserBoughtCourse } from "@/db/queries/courses";
import {
  getQuizWithQuestionsAndOptions,
  getChaptersWithContent,
  getCourseById,
} from "@/db/queries/courses";
import CourseLessonSection from "@/components/sections/CourseLessonSection";
import CourseQuizSection from "@/components/sections/CourseQuizSection";
import CourseContentSection from "@/components/sections/CourseContentSection";
import QuizResultSection from "@/components/sections/QuizResultSection";
import { QuizWithOptions } from "@/types/QuizWOptions";
import { Button } from "@/components/ui/button";

type QuizResultData = {
  score: number;
  passed: number;
  details: {
    question: string;
    user_answer: string;
    correct_answers: string[];
    is_correct: boolean;
  }[];
};

export default function LessonPage() {
  const { isAuthenticated, user } = useKindeBrowserClient();
  const [lesson, setLesson] = useState<Lesson[]>([]);
  const [quiz, setQuiz] = useState<QuizWithOptions[]>([]);
  const [chaptersWithContent, setChaptersWithContent] = useState<
    ChapterWithContent[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLesson, setIsLesson] = useState<boolean | undefined>(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<{
    [questionId: number]: string | string[];
  }>({});
  const [quizResult, setQuizResult] = useState<QuizResultData | undefined>();
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [timerStarted, setTimerStarted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [userProgress, setUserProgress] = useState<Record<number, boolean>>({});
  const [courseName, setCourseName] = useState<string>("");
  const [currentChapterName, setCurrentChapterName] = useState<string>("");
  const [certificateEligibility, setCertificateEligibility] = useState<{
    eligible: boolean;
    reason: string;
    certificateUrl?: string;
    certificateId?: string;
    completedCount?: number;
    totalCount?: number;
    isAdmin?: boolean;
  } | null>(null);
  const [isGeneratingCertificate, setIsGeneratingCertificate] = useState(false);
  const [certificateName, setCertificateName] = useState("");
  const [showNameInput, setShowNameInput] = useState(false);
  const [showSubmitConfirmation, setShowSubmitConfirmation] = useState(false);
  const [submitConfirm, setSubmitConfirm] = useState<boolean | null>(null);

  const router = useRouter();

  const params = useParams();
  const searchParams = useSearchParams();

  const courseId = Array.isArray(params.courseId)
    ? params.courseId[0]
    : params.courseId;
  const chapterId = params.chapterId;
  const lessonId = searchParams.get("lesson");
  const contentTypeParam = searchParams.get("type");
  const resolvedCurrentType =
    contentTypeParam || (isLesson === undefined ? "" : isLesson ? "lesson" : "quiz");

  useEffect(() => {
    const fetchData = async () => {
      // Reset transient quiz UI state whenever content changes.
      setIsSubmitting(false);
      setShowSubmitConfirmation(false);
      setSubmitConfirm(false);
      setQuizResult(undefined);

      if (isAuthenticated && user?.email) {
        const [purchased, roleRes] = await Promise.all([
          checkUserBoughtCourse(Number(courseId), user.email),
          fetch(`/api/user-role?email=${encodeURIComponent(user.email)}`).then(
            (res) => res.json()
          ),
        ]);

        if (!purchased && roleRes.role !== "admin") {
          router.push(`/courses/${courseId}`);
        }
      }

      const [chaptersData, courseData] = await Promise.all([
        getChaptersWithContent(Number(courseId)),
        getCourseById(Number(courseId)),
      ]);

      setChaptersWithContent(chaptersData);

      // Set course name
      if (courseData && courseData.length > 0) {
        setCourseName(courseData[0].title);
      }

      // Set current chapter name
      const currentChapter = chaptersData.find(
        (chapter) => chapter.id === Number(chapterId)
      );
      if (currentChapter) {
        setCurrentChapterName(currentChapter.title);
      }

      const chapterFromParams = chaptersData.find(
        (chapter) => chapter.id === Number(chapterId)
      );
      const allCourseItems = chaptersData
        .flatMap((chapter) =>
          [
            ...((chapter.lessons ?? []).map((item) => ({
              ...item,
              type: "lesson" as const,
              chapterId: chapter.id,
              chapterOrder: chapter.order || 0,
            })) || []),
            ...((chapter.quizzes ?? []).map((item) => ({
              ...item,
              type: "quiz" as const,
              chapterId: chapter.id,
              chapterOrder: chapter.order || 0,
            })) || []),
          ].sort((a, b) => (a.order || 0) - (b.order || 0))
        )
        .sort((a, b) => {
          if (a.chapterOrder !== b.chapterOrder) {
            return a.chapterOrder - b.chapterOrder;
          }

          return (a.order || 0) - (b.order || 0);
        });

      const fallbackItem =
        currentChapter && currentChapter.id === Number(chapterId)
          ? [
              ...((currentChapter.lessons ?? []).map((item) => ({
                ...item,
                type: "lesson" as const,
                chapterId: currentChapter.id,
              })) || []),
              ...((currentChapter.quizzes ?? []).map((item) => ({
                ...item,
                type: "quiz" as const,
                chapterId: currentChapter.id,
              })) || []),
            ].sort((a, b) => (a.order || 0) - (b.order || 0))[0] || allCourseItems[0]
          : allCourseItems[0];

      const currentChapterItems = [
        ...((chapterFromParams?.lessons ?? []).map((item) => ({
          ...item,
          type: "lesson" as const,
        })) || []),
        ...((chapterFromParams?.quizzes ?? []).map((item) => ({
          ...item,
          type: "quiz" as const,
        })) || []),
      ];

      const current = currentChapterItems.find(
        (item) =>
          item.id === Number(lessonId) &&
          (!contentTypeParam || item.type === contentTypeParam)
      );

      if (!current && fallbackItem) {
        router.replace(
          `/courses/${courseId}/learn/${fallbackItem.chapterId}?lesson=${fallbackItem.id}&type=${fallbackItem.type}`
        );
        return;
      }

      const isLesson =
        contentTypeParam === "lesson"
          ? true
          : contentTypeParam === "quiz"
          ? false
          : current?.type === "lesson";

      let lesson: Lesson[] = [];
      if (isLesson) {
        lesson = current ? [current as Lesson] : [];
      } else {
        const quizData = current
          ? await getQuizWithQuestionsAndOptions(current.id)
          : null;
        const normalizedQuestions = (quizData?.questions ?? []).map(
          (question) => ({
            ...question,
            options: question.options.map((opt) => ({
              ...opt,
              option_text: opt.option_text ?? "",
            })),
          })
        );
        setQuiz(normalizedQuestions);
        setTimeLeft(Number(quizData?.duration ?? 0) * 60);
      }

      if (!current) {
        setLesson([]);
        setQuiz([]);
        setIsLoading(false);
        return;
      }

      setLesson(lesson);
      setIsLesson(isLesson);
      setIsLoading(false);
      setTimerStarted(true);

      // 수료증 자격 확인
      if (user?.email) {
        checkCertificateEligibility();
      }

      // 사용자 진행 상황 가져오기
      if (user?.email) {
        fetchUserProgress();
      }
    };

    fetchData();
  }, [
    courseId,
    chapterId,
    lessonId,
    contentTypeParam,
    isAuthenticated,
    router,
    user?.email,
  ]);

  useEffect(() => {
    if (timeLeft <= 0 || !timerStarted) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleTimeExpired(); // 시간 초과시, 자동 서브밋
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft, timerStarted]);

  const handleTimeExpired = async () => {
    await submitQuiz();
  };

  const nextQuestion = async () => {
    if (currentQuestionIndex < quiz.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      await checkSubmittable();
    }
  };

  const checkSubmittable = async () => {
    setIsSubmitting(true);

    const allQuestionsAnswered = quiz.every((question) => {
      const answer = userAnswers[question.id];

      if (answer === undefined) return false;

      // For short answers, require non-empty text input.
      if (question.question_type === "short_answer") {
        return typeof answer === "string" && answer.trim() !== "";
      }

      // For multiple-choice, any selected option(s) are considered answered.
      return (
        (typeof answer === "string" && answer.trim() !== "") ||
        (Array.isArray(answer) && answer.length > 0)
      );
    });

    if (!allQuestionsAnswered) {
      setShowSubmitConfirmation(true);
    } else {
      setSubmitConfirm(true);
    }
  };

  const submitQuiz = async () => {
    setShowSubmitConfirmation(false);
    try {
      const res = await fetch("/api/courses/program/quiz/submit", {
        method: "POST",
        body: JSON.stringify({
          answers: userAnswers,
          quizId: lessonId,
          userEmail: user?.email,
          chapterId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "This quiz is no longer available.");
        router.replace(`/courses/${courseId}`);
        return;
      }

      setQuizResult(data);
      await Promise.all([fetchUserProgress(), checkCertificateEligibility()]);
    } finally {
      setIsSubmitting(false);
      setSubmitConfirm(false);
    }
  };

  useEffect(() => {
    if (submitConfirm) {
      submitQuiz();
    }
  }, [submitConfirm])

  const cancelSubmit = () => {
    setShowSubmitConfirmation(false);
    setIsSubmitting(false);
    setSubmitConfirm(false);
  };

  // multiple_choice 문제 핸들러
  const handleCheckboxChange = (
    questionId: number,
    option_text: string,
    checked: boolean,
    allowMultiple: boolean
  ) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: allowMultiple
        ? (() => {
            const current = prev[questionId];
            const currentValues = Array.isArray(current)
              ? current
              : typeof current === "string" && current.trim() !== ""
              ? [current]
              : [];

            return checked
              ? Array.from(new Set([...currentValues, option_text]))
              : currentValues.filter((value) => value !== option_text);
          })()
        : option_text,
    }));
  };

  // short_answer 문제 핸들러
  const handleTextChange = (questionId: number, value: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  // 사용자 진행 상황 가져오기
  const fetchUserProgress = async () => {
    if (!user?.email) return;

    try {
      const response = await fetch(
        `/api/user-progress?courseId=${courseId}&userEmail=${encodeURIComponent(
          user.email
        )}`
      );
      const data = await response.json();
      setUserProgress(data.progress || {});
    } catch (error) {
      console.error("Error fetching user progress:", error);
    }
  };

  // 수료증 자격 확인
  const checkCertificateEligibility = async () => {
    if (!user?.email) return;

    try {
      const response = await fetch(
        `/api/certificates/generate?courseId=${courseId}&userEmail=${encodeURIComponent(
          user.email
        )}`
      );
      const data = await response.json();
      setCertificateEligibility(data);
    } catch (error) {
      console.error("Error checking certificate eligibility:", error);
    }
  };

  // 수료증 발급/다운로드
  const handleCertificateDownload = async () => {
    if (!user?.email) return;

    // 영문 이름이 입력되지 않은 경우 입력 필드 표시
    if (!certificateName.trim()) {
      setShowNameInput(true);
      return;
    }

    setIsGeneratingCertificate(true);
    try {
      const response = await fetch("/api/certificates/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          courseId: Number(courseId),
          userEmail: user.email,
          certificateName: certificateName.trim(),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.certificateUrl) {
          // 새 탭에서 수료증 열기
          window.open(data.certificateUrl, "_blank");
          // 자격 상태 다시 확인
          await checkCertificateEligibility();
          // 입력 필드 숨기기
          setShowNameInput(false);
        }
      } else {
        const errorData = await response.json();
        alert(errorData.error || "Failed to generate certificate");
      }
    } catch (error) {
      console.error("Error generating certificate:", error);
      alert("Failed to generate certificate");
    } finally {
      setIsGeneratingCertificate(false);
    }
  };

  const isLastItem = (() => {
    if (!lessonId || !chapterId) return false;

    // 모든 챕터의 모든 아이템을 평탄화
    const allItems: { chapterId: number; itemId: number }[] = [];

    chaptersWithContent.forEach((chapter) => {
      // 각 챕터의 lessons와 quizzes를 order로 정렬
      const chapterItems = [
        ...(chapter.lessons ?? []).map((item) => ({ ...item, type: "lesson" })),
        ...(chapter.quizzes ?? []).map((item) => ({ ...item, type: "quiz" })),
      ].sort((a, b) => (a.order || 0) - (b.order || 0));

      chapterItems.forEach((item) => {
        allItems.push({
          chapterId: chapter.id,
          itemId: item.id,
        });
      });
    });

    // 현재 아이템이 전체 코스의 마지막 아이템인지 확인
    const currentIndex = allItems.findIndex(
      (item) => item.itemId === Number(lessonId)
    );

    return currentIndex === allItems.length - 1;
  })();

  const handleNextLesson = () => {
    if (!lessonId || !chapterId) return;

    // 현재 챕터 찾기
    const currentChapterIndex = chaptersWithContent.findIndex(
      (ch) => ch.id === Number(chapterId)
    );
    const currentChapter = chaptersWithContent[currentChapterIndex];

    if (!currentChapter) return;

    // 챕터 내 콘텐츠를 order로 정렬
    const chapterItems = [
      ...(currentChapter.lessons ?? []).map((item) => ({
        ...item,
        type: "lesson",
      })),
      ...(currentChapter.quizzes ?? []).map((item) => ({
        ...item,
        type: "quiz",
      })),
    ].sort((a, b) => (a.order || 0) - (b.order || 0));

    // 현재 아이템의 index
    const currentIndex = chapterItems.findIndex(
      (item) => item.id === Number(lessonId)
    );

    if (currentIndex === -1) {
      console.warn("Current item not found in chapter sequence:", {
        chapterId,
        lessonId,
      });
      return;
    }

    // 같은 챕터 내 다음 아이템 존재하면 이동
    if (currentIndex < chapterItems.length - 1) {
      const nextItem = chapterItems[currentIndex + 1];
      setQuizResult(undefined);
      setCurrentQuestionIndex(0);
      setUserAnswers({});
      router.push(
        `/courses/${courseId}/learn/${chapterId}?lesson=${nextItem.id}&type=${nextItem.type}`
      );
    } else {
      // 현재 챕터가 끝났으면 다음 챕터의 첫 번째 아이템으로 이동
      const nextChapterIndex = currentChapterIndex + 1;
      if (nextChapterIndex < chaptersWithContent.length) {
        const nextChapter = chaptersWithContent[nextChapterIndex];
        const nextChapterItems = [
          ...(nextChapter.lessons ?? []).map((item) => ({
            ...item,
            type: "lesson",
          })),
          ...(nextChapter.quizzes ?? []).map((item) => ({
            ...item,
            type: "quiz",
          })),
        ].sort((a, b) => (a.order || 0) - (b.order || 0));

        if (nextChapterItems.length > 0) {
          const firstItem = nextChapterItems[0];
          setQuizResult(undefined);
          setCurrentQuestionIndex(0);
          setUserAnswers({});
          router.push(
            `/courses/${courseId}/learn/${nextChapter.id}?lesson=${firstItem.id}&type=${firstItem.type}`
          );
        }
      }
    }
  };

  const handleNextLessonClick = async () => {
    if (!user?.email || !lessonId) return;

    try {
      // 현재 강의를 완료 상태로 설정
      const response = await fetch("/api/courses/program/progress/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userEmail: user.email,
          lessonId: Number(lessonId),
          currentTime: 0, // 버튼 클릭으로 완료 처리
          passed: 1, // 완료 상태로 설정
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        alert(errorData?.error || "This lesson is no longer available.");
        router.replace(`/courses/${courseId}`);
        return;
      }

      // 진행 상황과 수료증 자격 다시 확인
      await Promise.all([fetchUserProgress(), checkCertificateEligibility()]);

      // 다음 강의로 이동 또는 코스 완료
      if (isLastItem) {
        router.push(`/courses/${courseId}`);
      } else {
        handleNextLesson();
      }
    } catch (error) {
      console.error("Error marking lesson as complete:", error);
      alert("강의 완료 처리 중 오류가 발생했습니다.");
    }
  };

  const showSidebarCertificateAction =
    !!certificateEligibility &&
    !certificateEligibility.isAdmin &&
    certificateEligibility.reason !==
      "This course does not support certificate issuance." &&
    (certificateEligibility.eligible ||
      Boolean(certificateEligibility.certificateUrl));

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <aside className="order-2 md:order-1 flex flex-col w-full md:w-1/5 border-t md:border-t-0 md:border-r md:max-h-screen md:overflow-y-auto">
        {showSidebarCertificateAction && (
          <div className="px-3 pt-3">
            {certificateEligibility?.eligible ? (
              <Button
                onClick={handleCertificateDownload}
                disabled={isGeneratingCertificate}
                className="w-full bg-[#717F64] text-white hover:bg-[#5F6A52]"
              >
                {isGeneratingCertificate
                  ? "Generating..."
                  : "Generate Certificate"}
              </Button>
            ) : (
              <Button
                onClick={() =>
                  window.open(certificateEligibility?.certificateUrl, "_blank")
                }
                className="w-full bg-[#717F64] text-white hover:bg-[#5F6A52]"
              >
                Download Certificate
              </Button>
            )}
          </div>
        )}
        <h2 className="text-xl text-center font-semibold my-4 text-black">
          Course Content
        </h2>
        {isLoading ? (
          <>
            {[...Array(2)].map((_, i) => (
              <div key={i} className="mb-4 px-2">
                <Skeleton className="h-6 w-3/4 mb-2" />

                <div className="space-y-2">
                  {[...Array(3)].map((_, j) => (
                    <Skeleton key={j} className="h-8 w-full" />
                  ))}
                </div>
              </div>
            ))}
          </>
        ) : (
          chaptersWithContent.map((chapter, chapterIndex) => (
            <CourseContentSection
              key={chapter.id}
              chapter={chapter}
              chapterIndex={chapterIndex}
              lessonId={lessonId ?? ""}
              currentType={resolvedCurrentType}
              courseId={courseId ?? ""}
              userProgress={userProgress}
            />
          ))
        )}
      </aside>

      <main className="order-1 md:order-2 w-full md:w-4/5 p-4">
        {/* 수료증 섹션 */}
        {certificateEligibility &&
          !certificateEligibility.isAdmin &&
          certificateEligibility.reason !==
          "This course does not support certificate issuance." && (
            <div className="mb-6 p-4 border rounded-lg bg-gray-50">
              <h3 className="text-lg font-semibold mb-2">Certificate</h3>
              {certificateEligibility.eligible ? (
                <div className="space-y-3">
                  <p className="text-green-600">
                    ✓ {certificateEligibility.reason}
                  </p>
                  {showNameInput ? (
                    <div className="space-y-2">
                      <label className="block text-sm font-medium">
                        Enter your name for the certificate (English only):
                      </label>
                      <input
                        type="text"
                        value={certificateName}
                        onChange={(e) => setCertificateName(e.target.value)}
                        placeholder="Your name in English"
                        className="w-full p-2 border rounded"
                        pattern="[A-Za-z0-9\s]+"
                      />
                      <div className="flex gap-2">
                        <Button
                          onClick={handleCertificateDownload}
                          disabled={
                            isGeneratingCertificate || !certificateName.trim()
                          }
                          className="bg-[#717f64] hover:bg-[#5F6A52]"
                        >
                          {isGeneratingCertificate
                            ? "Generating..."
                            : "Generate Certificate"}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setShowNameInput(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      onClick={handleCertificateDownload}
                      disabled={isGeneratingCertificate}
                      className="bg-[#717f64] hover:bg-[#5F6A52]"
                    >
                      {isGeneratingCertificate
                        ? "Generating..."
                        : "Generate Certificate"}
                    </Button>
                  )}
                </div>
              ) : certificateEligibility.certificateUrl ? (
                <div className="space-y-2">
                  <p className="text-blue-600">Certificate already issued!</p>
                  <p className="text-sm text-gray-600">
                    Certificate ID: {certificateEligibility.certificateId}
                  </p>
                  <Button
                    onClick={() =>
                      window.open(
                        certificateEligibility.certificateUrl,
                        "_blank"
                      )
                    }
                    className="bg-[#717f64] hover:bg-[#5F6A52]"
                  >
                    Download Certificate
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-orange-600">
                    {certificateEligibility.reason}
                  </p>
                  {certificateEligibility.completedCount !== undefined && (
                    <p className="text-sm text-gray-600">
                      Progress: {certificateEligibility.completedCount}/
                      {certificateEligibility.totalCount} items completed
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

        {!isLoading && !quizResult && isLesson && user?.email && lesson.length > 0 ? ( // Lesson 일때
          <CourseLessonSection
            key={lesson[0].id}
            title={lesson[0].title}
            link={lesson[0].video_link}
            lessonId={lesson[0].id}
            userEmail={user?.email}
            onVideoCompleted={(isEnded) => {
              if (isEnded) {
                checkCertificateEligibility();
              }
            }}
          >
            <Button
              onClick={handleNextLessonClick}
              className="px-6 py-2 bg-[#717F64] text-white rounded hover:bg-[#5F6A52]"
            >
              {isLastItem ? "Complete Course" : "Next Lesson"}
            </Button>
          </CourseLessonSection>
        ) : !isLoading && !quizResult && !isLesson ? ( // 퀴즈 일때
          <CourseQuizSection
            timeLeft={timeLeft}
            currentQuestionIndex={currentQuestionIndex}
            setCurrentQuestionIndex={setCurrentQuestionIndex}
            quiz={quiz}
            userAnswers={userAnswers}
            handleCheckboxChange={handleCheckboxChange}
            handleTextChange={handleTextChange}
            nextQuestion={nextQuestion}
            isSubmitting={isSubmitting}
            showSubmitConfirmation={showSubmitConfirmation}
            setSubmitConfirm={setSubmitConfirm}
            cancelSubmit={cancelSubmit}
          />
        ) : quizResult ? ( // 퀴즈 서브밋 후에 결과가 있을때
          <>
            <QuizResultSection
              result={quizResult}
              totalQuiz={quiz.length}
              courseName={courseName}
              chapterName={currentChapterName}
              onRetakeQuiz={() => {
                setQuizResult(undefined);
                setCurrentQuestionIndex(0);
                setUserAnswers({});
                setTimeLeft(600); // 10분으로 리셋
                setTimerStarted(false);
              }}
            />
            {quizResult.passed === 1 && !isLastItem && (
              <div className="flex justify-end mt-4">
                <Button
                  onClick={handleNextLesson}
                  className="px-6 py-2 bg-[#717F64] text-white rounded hover:bg-[#5F6A52]"
                >
                  Next
                </Button>
              </div>
            )}
          </>
        ) : (
          // 로딩중
          <>
            <div className="my-4">
              <Skeleton className="h-8 w-1/2 mb-4" />
            </div>

            <Skeleton className="aspect-video w-full rounded-md" />
          </>
        )}
      </main>
    </div>
  );
}
