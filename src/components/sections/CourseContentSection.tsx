import { useRouter } from "next/navigation";
import { FaYoutube } from "react-icons/fa";
import { MdQuiz } from "react-icons/md";
import { ChapterWithContent } from "@/types/ChapterWContent";
import { FaCheckCircle } from "react-icons/fa";

export default function CourseContentSection({
    chapter,
    chapterIndex,
    lessonId,
    courseId,
    userProgress
}: {
    chapter: ChapterWithContent,
    chapterIndex: number,
    lessonId: string,
    courseId: string,
    userProgress: Record<number, boolean>,
}) {
    const router = useRouter();

    return (
        <div key={chapter.id} className="mb-4">
            <div className="text-black font-semibold bg-[#eff1f6] px-2 pyb-1">
                Chapter {chapterIndex + 1}. {chapter.title}
            </div>

            <ul className="mt-2 space-y-1">
                {(chapter.lessons || []).map((lesson) => {
                    const isActive = String(lesson.id) === lessonId;
                    const isPassed = userProgress[lesson.id];

                    return (
                        <li key={lesson.id}>
                            <button
                                onClick={() =>
                                    router.push(`/courses/${courseId}/learn/${chapter.id}?lesson=${lesson.id}`)
                                }
                                className={`flex justify-between items-center text-left w-full px-3 py-3 text-sm ${isActive ? "bg-[#717F64] text-white" : "hover:bg-gray-100 text-[#171740]"
                                    }`}
                            >
                                <span className="flex items-center gap-2">
                                    <FaYoutube />
                                    {lesson.title}
                                </span>
                                {isPassed ? (
                                    <span
                                        title="Completed"
                                        className="text-green-500 font-semibold text-lg ml-2"
                                    >
                                        <FaCheckCircle />
                                    </span>
                                ) : (
                                    <span
                                        title="Not completed"
                                        className="text-gray-400 font-semibold text-lg ml-2"
                                    >
                                        <FaCheckCircle />
                                    </span>
                                )}
                            </button>
                        </li>
                    );
                })}

                {chapter.quizzes?.length > 0 && (
                    <li key={`quiz-${chapter.id}`}>
                        <button
                            onClick={() =>
                                router.push(`/courses/${courseId}/learn/${chapter.id}?lesson=${chapter.quizzes[0].id}`)
                            }
                            className={`flex justify-between items-center text-left w-full px-3 py-3 text-sm ${String(chapter.quizzes[0].id) === lessonId
                                ? "bg-[#717F64] text-white"
                                : "hover:bg-gray-100 text-[#171740]"
                                }`}
                        >
                            <span className="flex items-center gap-2">
                                <MdQuiz />
                                Quiz
                            </span>
                            {userProgress[chapter.quizzes[0].id] ? (
                                <span
                                    title="Passed"
                                    className="text-green-500 font-semibold text-lg ml-2"
                                >
                                    <FaCheckCircle />
                                </span>
                            ) : (
                                <span
                                    title="Not Passed"
                                    className="text-gray-400 font-semibold text-lg ml-2"
                                >
                                    <FaCheckCircle />
                                </span>
                            )}
                        </button>
                    </li>
                )}
            </ul>

        </div>
    )
}