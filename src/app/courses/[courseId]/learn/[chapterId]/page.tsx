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
  getLessonByChapterId,
} from "@/db/queries/courses";
import CourseLessonSection from "@/components/sections/CourseLessonSection";
import CourseQuizSection from "@/components/sections/CourseQuizSection";
import CourseContentSection from "@/components/sections/CourseContentSection";
import QuizResultSection from "@/components/sections/QuizResultSection";
import { QuizWithOptions } from "@/types/QuizWOptions";
import { Button } from "@/components/ui/button";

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
  const [quizResult, setQuizResult] = useState();
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [timerStarted, setTimerStarted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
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

  const router = useRouter();

  const params = useParams();
  const searchParams = useSearchParams();

  const courseId = Array.isArray(params.courseId)
    ? params.courseId[0]
    : params.courseId;
  const chapterId = params.chapterId;
  const lessonId = searchParams.get("lesson");

  useEffect(() => {
    const fetchData = async () => {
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

      const chapters = await getChaptersWithContent(Number(courseId));

      const allItems = chapters.flatMap((chapter) => [
        ...(chapter.lessons || []),
        ...(chapter.quizzes || []),
      ]);

      const current = allItems.find((item) => item.id === Number(lessonId));
      const isLesson = current && "video_link" in current;

      let lesson: Lesson[] = [];
      if (isLesson) {
        const lessons = await getLessonByChapterId(Number(chapterId));
        lesson = lessons.filter((a) => a.id === Number(lessonId));
      } else {
        const quizData = await getQuizWithQuestionsAndOptions(Number(lessonId));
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

      setChaptersWithContent(chapters);
      setLesson(lesson);
      setIsLesson(isLesson);
      setIsLoading(false);
      setTimerStarted(true);

      // 수료증 자격 확인
      if (user?.email) {
        checkCertificateEligibility();
      }
    };

    fetchData();
  }, [courseId, chapterId, lessonId, isAuthenticated, router, user?.email]);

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
      await submitQuiz();
    }
  };

  const submitQuiz = async () => {
    setIsSubmitting(true);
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

    setQuizResult(data);
    setIsSubmitting(false);
  };

  // multiple_choice 문제 핸들러
  const handleCheckboxChange = (questionId: number, option_text: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: option_text,
    }));
  };

  // short_answer 문제 핸들러
  const handleTextChange = (questionId: number, value: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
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
      console.log("Certificate eligibility data:", data);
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

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <aside className="flex flex-col w-full md:w-1/5 border-r max-h-screen md:max-h-screen overflow-y-auto">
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
          <>
            {chaptersWithContent.map((chapter, chapterIndex) => (
              <CourseContentSection
                key={chapter.id}
                chapter={chapter}
                chapterIndex={chapterIndex}
                lessonId={lessonId ?? ""}
                courseId={courseId ?? ""}
              />
            ))}

            {/* Certificate Section */}
            {certificateEligibility && !certificateEligibility.isAdmin && (
              <div className="mt-6 px-4 pb-4">
                <div className="border-t border-gray-200 pt-4">
                  <h3 className="text-lg font-semibold text-black mb-3">
                    Certificate
                  </h3>

                  {certificateEligibility.eligible ? (
                    <div className="space-y-3">
                      {certificateEligibility.certificateUrl ? (
                        // 이미 발급된 수료증이 있는 경우
                        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <svg
                              className="w-5 h-5 text-green-600"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                              />
                            </svg>
                            <span className="text-sm font-medium text-green-800">
                              Certificate Issued
                            </span>
                          </div>
                          <p className="text-sm text-green-700 mb-3">
                            Congratulations! You have completed this course.
                          </p>
                          <Button
                            onClick={() =>
                              window.open(
                                certificateEligibility.certificateUrl,
                                "_blank"
                              )
                            }
                            className="w-full bg-green-600 hover:bg-green-700 text-white text-sm py-2"
                            size="sm"
                          >
                            View Certificate
                          </Button>
                          {certificateEligibility.certificateId && (
                            <p className="text-xs text-green-600 mt-2">
                              Certificate ID:{" "}
                              {certificateEligibility.certificateId}
                            </p>
                          )}
                        </div>
                      ) : (
                        // 수료증 발급 가능한 경우
                        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <svg
                              className="w-5 h-5 text-blue-600"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                              />
                            </svg>
                            <span className="text-sm font-medium text-blue-800">
                              Certificate Available
                            </span>
                          </div>
                          <p className="text-sm text-blue-700 mb-3">
                            You have completed all videos! Generate your
                            certificate now.
                          </p>

                          {showNameInput && (
                            <div className="mb-3">
                              <label className="block text-sm font-medium text-blue-800 mb-1">
                                Enter your name for the certificate (English
                                only):
                              </label>
                              <input
                                type="text"
                                value={certificateName}
                                onChange={(e) =>
                                  setCertificateName(e.target.value)
                                }
                                placeholder="e.g., John Smith"
                                className="w-full px-3 py-2 border border-blue-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                maxLength={50}
                              />
                              <p className="text-xs text-blue-600 mt-1">
                                Only English letters, numbers, and spaces are
                                allowed.
                              </p>
                            </div>
                          )}

                          <Button
                            onClick={handleCertificateDownload}
                            disabled={isGeneratingCertificate}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm py-2"
                            size="sm"
                          >
                            {isGeneratingCertificate
                              ? "Generating..."
                              : showNameInput && !certificateName.trim()
                              ? "Enter Name First"
                              : "Generate Certificate"}
                          </Button>
                        </div>
                      )}
                    </div>
                  ) : (
                    // 수료증 발급 불가능한 경우
                    <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <svg
                          className="w-5 h-5 text-gray-500"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="text-sm font-medium text-gray-700">
                          Certificate Progress
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        {certificateEligibility.reason}
                      </p>
                      {certificateEligibility.completedCount !== undefined &&
                        certificateEligibility.totalCount !== undefined && (
                          <div className="mt-2">
                            <div className="flex justify-between text-xs text-gray-600 mb-1">
                              <span>Progress</span>
                              <span>
                                {certificateEligibility.completedCount}/
                                {certificateEligibility.totalCount}
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{
                                  width: `${
                                    (certificateEligibility.completedCount /
                                      certificateEligibility.totalCount) *
                                    100
                                  }%`,
                                }}
                              ></div>
                            </div>
                          </div>
                        )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </aside>

      <main className="w-full md:w-4/5 p-4">
        {!isLoading && !quizResult && isLesson && user?.email ? ( // Lesson 일때
          <CourseLessonSection
            key={lesson[0].id}
            title={lesson[0].title}
            link={lesson[0].video_link}
            lessonId={lesson[0].id}
            userEmail={user?.email}
            onVideoCompleted={checkCertificateEligibility}
          />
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
          />
        ) : quizResult ? ( // 퀴즈 서브밋 후에 결과가 있을때
          <QuizResultSection result={quizResult} totalQuiz={quiz.length} />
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
