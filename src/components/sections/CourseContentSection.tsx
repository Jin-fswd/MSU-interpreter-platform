import { useRouter } from "next/navigation";
import { FaYoutube } from "react-icons/fa";
import { MdQuiz } from "react-icons/md";
import { ChapterWithContent } from "@/types/ChapterWContent";
import { FaCheckCircle } from "react-icons/fa";

export default function CourseContentSection({
  chapter,
  chapterIndex,
  lessonId,
  currentType,
  courseId,
  userProgress,
}: {
  chapter: ChapterWithContent;
  chapterIndex: number;
  lessonId: string;
  currentType: string;
  courseId: string;
  userProgress: Record<number, boolean>;
}) {
  const router = useRouter();

  return (
    <div key={chapter.id} className="mb-4">
      <div className="text-black font-semibold bg-[#eff1f6] px-2 pyb-1 flex items-center justify-between">
        <span>
          Chapter {chapterIndex + 1}. {chapter.title}
        </span>
      </div>

      <ul className="mt-2 space-y-1">
        {/* 레슨과 퀴즈를 order로 정렬해서 통합 렌더링 */}
        {[
          ...(chapter.lessons || []).map((item) => ({
            ...item,
            type: "lesson" as const,
          })),
          ...(chapter.quizzes || []).map((item) => ({
            ...item,
            type: "quiz" as const,
          })),
        ]
          .sort((a, b) => (a.order || 0) - (b.order || 0))
          .map((item) => {
            const isActive =
              String(item.id) === lessonId && item.type === currentType;
            const isPassed = userProgress[item.id];

            return (
              <li key={`${item.type}-${item.id}`}>
                <button
                  onClick={() => {
                    router.push(
                      `/courses/${courseId}/learn/${chapter.id}?lesson=${item.id}&type=${item.type}`
                    );
                  }}
                  className={`flex justify-between items-center text-left w-full px-3 py-3 text-sm ${
                    isActive
                      ? "bg-[#717F64] text-white"
                      : "hover:bg-gray-100 text-[#171740]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {item.type === "lesson" ? <FaYoutube /> : <MdQuiz />}
                    {item.type === "lesson"
                      ? item.title
                      : item.title?.trim()
                        ? item.title
                        : "Quiz"}
                  </span>
                  {isPassed ? (
                    <span
                      title={item.type === "lesson" ? "Completed" : "Passed"}
                      className="text-green-500 font-semibold text-lg ml-2"
                    >
                      <FaCheckCircle />
                    </span>
                  ) : (
                    <span
                      title={
                        item.type === "lesson" ? "Not completed" : "Not Passed"
                      }
                      className="text-gray-400 font-semibold text-lg ml-2"
                    >
                      <FaCheckCircle />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
      </ul>
    </div>
  );
}
