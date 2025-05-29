'use client';

import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { useParams, useSearchParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Course, Lesson } from "@/db/schema";
import { ChapterWithContent } from "@/types/ChapterWContent";
import { checkUserBoughtCourse } from "@/db/queries/courses";
import { getCourseById, getChaptersWithContent, getLessonByChapterId } from "@/db/queries/courses";
import { FaYoutube } from "react-icons/fa";
import { MdQuiz } from "react-icons/md";

export default function LessonPage() {
    const { isAuthenticated, user } = useKindeBrowserClient();
    const [course, setCourse] = useState<Course[]>([]);
    const [lesson, setLesson] = useState<Lesson[]>([]);
    const [chaptersWithContent, setChaptersWithContent] = useState<ChapterWithContent[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const router = useRouter();

    const params = useParams();
    const searchParams = useSearchParams();

    const courseId = params.courseId;
    const chapterId = params.chapterId;
    const lessonId = searchParams.get('lesson');

    useEffect(() => {
        const fetchData = async () => {
            if (isAuthenticated && user?.email) {
                const purchased = await checkUserBoughtCourse(Number(courseId), user.email);
                if (!purchased) {
                    router.push(`/courses/${courseId}`);
                }
            }

            const course = await getCourseById(Number(courseId));
            const chapters = await getChaptersWithContent(Number(courseId));
            const lessons = await getLessonByChapterId(Number(chapterId));
            const lesson = lessons.filter((a: Lesson) => a.id === Number(lessonId));

            setChaptersWithContent(chapters);
            setCourse(course);
            setLesson(lesson);

            setIsLoading(false);
        };
        fetchData();
    }, [courseId, chapterId, lessonId]);

    function extractVideoId(url: string) {
        const match = url.match(/(?:youtu\.be\/|v=)([a-zA-Z0-9_-]{11})/);
        return match ? match[1] : '';
    }


    return (
        <div className="flex min-h-screen">
            {/* Left: Course Content */}
            <aside className="flex flex-col w-full md:w-1/5 border-r max-h-screen overflow-y-auto">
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
                        <div key={chapter.id} className="mb-4">
                            <div className="text-black font-semibold bg-[#eff1f6] px-2 pyb-1">
                                Chapter {chapterIndex + 1}. {chapter.title}
                            </div>

                            <ul className="mt-2 space-y-1">
                                {[...(chapter.lessons || []), ...(chapter.quizzes || [])].map((item, i) => {
                                    const isLesson = 'video_link' in item;
                                    const isActive = String(item.id) === lessonId;

                                    return (
                                        <li key={item.id}>
                                            <button
                                                onClick={() => {
                                                    router.push(`/courses/${courseId}/learn/${chapter.id}?lesson=${item.id}`);
                                                }}
                                                className={`flex justify-between items-center text-left w-full px-3 py-3 text-sm ${isActive
                                                    ? 'bg-[#717F64] text-white'
                                                    : 'hover:bg-gray-100 text-[#171740]'
                                                    }`}
                                            >
                                                <span className="flex items-center gap-2">
                                                    {isLesson ? <FaYoutube /> : <MdQuiz />}
                                                    {isLesson ? (item as Lesson).title : `Quiz - ${i + 1}`}
                                                </span>
                                                <span className="text-xs text-gray-500">{/* duration */}</span>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))
                )}
            </aside>


            {/* Right: Lesson Player */}
            <main className="w-full md:w-4/5 p-4">
                {isLoading ? (
                    <>
                        <div className="my-4">
                            <Skeleton className="h-8 w-1/2 mb-4" />
                        </div>

                        <Skeleton className="aspect-video w-full rounded-md" />
                    </>
                ) : (
                    <>
                        <div className="my-4">
                            <h1 className="text-black text-3xl font-bold">{lesson[0].title}</h1>
                        </div>
                        <div className="aspect-video bg-black rounded-md overflow-hidden">
                            <iframe
                                src={`https://www.youtube.com/embed/${extractVideoId(lesson[0].video_link)}`}
                                title="Lesson Video"
                                allowFullScreen
                                className="w-full h-full"
                            />
                        </div>
                    </>
                )}
            </main>
        </div>

    );
}