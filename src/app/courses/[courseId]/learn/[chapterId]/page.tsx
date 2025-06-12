'use client';

import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { useParams, useSearchParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Lesson } from "@/db/schema";
import { ChapterWithContent } from "@/types/ChapterWContent";
import { checkUserBoughtCourse } from "@/db/queries/courses";
import { getQuizWithQuestionsAndOptions, getChaptersWithContent, getLessonByChapterId } from "@/db/queries/courses";
import CourseLessonSection from "@/components/sections/CourseLessonSection";
import CourseQuizSection from "@/components/sections/CourseQuizSection";
import CourseContentSection from "@/components/sections/CourseContentSection";
import QuizResultSection from "@/components/sections/QuizResultSection";
import { QuizWithOptions } from "@/types/QuizWOptions";

export default function LessonPage() {
    const { isAuthenticated, user } = useKindeBrowserClient();
    const [lesson, setLesson] = useState<Lesson[]>([]);
    const [quiz, setQuiz] = useState<QuizWithOptions[]>([]);
    const [chaptersWithContent, setChaptersWithContent] = useState<ChapterWithContent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isLesson, setIsLesson] = useState<boolean | undefined>(true);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState<{ [questionId: number]: string | string[] }>({});
    const [quizResult, setQuizResult] = useState();
    const [timeLeft, setTimeLeft] = useState<number>(0);
    const [timerStarted, setTimerStarted] = useState<boolean>(false);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [userProgress, setUserProgress] = useState<Record<number, boolean>>({});

    const router = useRouter();

    const params = useParams();
    const searchParams = useSearchParams();

    const courseId = Array.isArray(params.courseId) ? params.courseId[0] : params.courseId;
    const chapterId = params.chapterId;
    const lessonId = searchParams.get('lesson');

    useEffect(() => {
        const fetchData = async () => {
            if (isAuthenticated && user?.email) {
                const [purchased, roleRes] = await Promise.all([
                    checkUserBoughtCourse(Number(courseId), user.email),
                    fetch(`/api/user-role?email=${encodeURIComponent(user.email)}`).then(res => res.json()),
                ]);

                if (!purchased && roleRes.role !== "admin") {
                    router.push(`/courses/${courseId}`);
                }
            }

            const chapters = await getChaptersWithContent(Number(courseId));

            const lessonIds = chapters.flatMap(ch => ch.lessons.map(l => l.id));
            const quizIds = chapters.flatMap(ch => ch.quizzes.map(q => q.id));

            const progressRes = await fetch("/api/user-progress", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: user?.email,
                    lessonIds,
                    quizIds,
                }),
            });
            const progress = await progressRes.json();

            console.log(progress);

            setUserProgress(progress)

            const allItems = chapters.flatMap(chapter => [
                ...(chapter.lessons || []),
                ...(chapter.quizzes || []),
            ]);

            const current = allItems.find(item => item.id === Number(lessonId));
            const isLesson = current && "video_link" in current;

            let lesson: Lesson[] = [];
            if (isLesson) {
                const lessons = await getLessonByChapterId(Number(chapterId));
                lesson = lessons.filter(a => a.id === Number(lessonId));
            } else {
                const quizData = await getQuizWithQuestionsAndOptions(Number(lessonId));
                const normalizedQuestions = (quizData?.questions ?? []).map((question) => ({
                    ...question,
                    options: question.options.map((opt) => ({
                        ...opt,
                        option_text: opt.option_text ?? "",
                    })),
                }));
                setQuiz(normalizedQuestions);
                setTimeLeft((Number(quizData?.duration ?? 0)) * 60);
            }

            setChaptersWithContent(chapters);
            setLesson(lesson);
            setIsLesson(isLesson);
            setIsLoading(false);
            setTimerStarted(true);
        };

        fetchData();
    }, [courseId, chapterId, lessonId, isAuthenticated, router, user?.email]);

    useEffect(() => {
        if (timeLeft <= 0 || !timerStarted) return;

        const interval = setInterval(() => {
            setTimeLeft(prev => {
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
            method: 'POST',
            body: JSON.stringify({
                answers: userAnswers,
                quizId: lessonId,
                userEmail: user?.email,
                chapterId,
            })
        })

        const data = await res.json();

        setQuizResult(data);
        setIsSubmitting(false);
    }

    // multiple_choice 문제 핸들러
    const handleCheckboxChange = (questionId: number, option_text: string) => {
        setUserAnswers((prev) => ({
            ...prev,
            [questionId]: option_text,
        }));
    };

    // short_answer 문제 핸들러
    const handleTextChange = (questionId: number, value: string) => {
        setUserAnswers(prev => ({
            ...prev,
            [questionId]: value,
        }));
    };

    return (
        <div className="flex flex-col md:flex-row min-h-screen">
            <aside className="flex flex-col w-full md:w-1/5 border-r max-h-screen md:max-h-screen overflow-y-auto">
                <h2 className="text-xl text-center font-semibold my-4 text-black">Course Content</h2>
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
                            userProgress={userProgress}
                            lessonId={lessonId ?? ""}
                            courseId={courseId ?? ""}
                        />
                    ))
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
                ) : ( // 로딩중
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