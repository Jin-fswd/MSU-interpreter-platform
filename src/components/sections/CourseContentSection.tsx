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
  userProgress,
  allChapters,
}: {
  chapter: ChapterWithContent;
  chapterIndex: number;
  lessonId: string;
  courseId: string;
  userProgress: Record<number, boolean>;
  allChapters: ChapterWithContent[];
}) {
  const router = useRouter();

  // 이전 챕터의 퀴즈 통과 여부 확인
  const isPreviousChapterCompleted = () => {
    if (chapterIndex === 0) return true; // 첫 번째 챕터는 항상 접근 가능

    const previousChapter = allChapters[chapterIndex - 1];
    if (!previousChapter.quizzes || previousChapter.quizzes.length === 0) {
      // 이전 챕터에 퀴즈가 없으면 모든 비디오가 완료되었는지 확인
      return (
        previousChapter.lessons?.every((lesson) => userProgress[lesson.id]) ||
        false
      );
    }

    // 이전 챕터에 퀴즈가 있으면 퀴즈가 통과되었는지 확인
    return previousChapter.quizzes.every((quiz) => userProgress[quiz.id]);
  };

  const isChapterLocked = !isPreviousChapterCompleted();

  return (
    <div
      key={chapter.id}
      className={`mb-4 ${isChapterLocked ? "opacity-60" : ""}`}
    >
      <div className="text-black font-semibold bg-[#eff1f6] px-2 pyb-1 flex items-center justify-between">
        <span>
          Chapter {chapterIndex + 1}. {chapter.title}
        </span>
        {isChapterLocked && (
          <span className="text-sm text-gray-500 ml-2">🔒 Locked</span>
        )}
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
            const isActive = String(item.id) === lessonId;
            const isPassed = userProgress[item.id];

            return (
              <li key={`${item.type}-${item.id}`}>
                <button
                  onClick={() => {
                    console.log("Sidebar item clicked:", {
                      item,
                      isChapterLocked,
                      targetUrl: `/courses/${courseId}/learn/${chapter.id}?lesson=${item.id}`,
                    });
                    if (!isChapterLocked) {
                      router.push(
                        `/courses/${courseId}/learn/${chapter.id}?lesson=${item.id}`
                      );
                    }
                  }}
                  disabled={isChapterLocked}
                  className={`flex justify-between items-center text-left w-full px-3 py-3 text-sm ${
                    isActive
                      ? "bg-[#717F64] text-white"
                      : isChapterLocked
                      ? "cursor-not-allowed text-gray-400"
                      : "hover:bg-gray-100 text-[#171740]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {item.type === "lesson" ? <FaYoutube /> : <MdQuiz />}
                    {item.type === "lesson" ? item.title : "Quiz"}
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
