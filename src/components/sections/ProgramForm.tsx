import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { IoClose } from "react-icons/io5";

type Lesson = {
    id: string;
    title: string;
    videoUrl: string;
};

type Chapter = {
    title: string;
    lessons: Lesson[];
    quizzes: { id: string; title: string }[];
};

export default function ProgramForm({
    chapter,
    updateChapter,
}: {
    chapter: Chapter;
    updateChapter: (updated: Chapter) => void;
}) {
    const addLesson = () => {
        const updated = { ...chapter };
        updated.lessons.push({
            id: `${Date.now()}`,
            title: "",
            videoUrl: "",
        });
        updateChapter(updated);
    };

    const updateLesson = (
        lessonIndex: number,
        field: "title" | "videoUrl",
        value: string
    ) => {
        const updated = { ...chapter };
        updated.lessons[lessonIndex][field] = value;
        updateChapter(updated);
    };

    const removeLesson = (lessonIndex: number) => {
        const updated = { ...chapter };
        updated.lessons.splice(lessonIndex, 1);
        updateChapter(updated);
    };

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <p className="text-xl">Lessons</p>
                {chapter.lessons.map((lesson, lessonIndex) => (
                    <div className="relative border border-gray-300 rounded-md p-3">
                        <p className="text-lg font-semibold">Lesson {lessonIndex + 1}</p>
                        <button
                            type="button"
                            onClick={() => removeLesson(lessonIndex)}
                            className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
                        >
                            <IoClose size={23} />
                        </button>

                        <label
                            htmlFor={`lesson-title-${lesson.id}`}
                            className="text-lg"
                        >
                            Lesson Title
                        </label>
                        <Input
                            id={`lesson-title-${lesson.id}`}
                            value={lesson.title}
                            onChange={(e) =>
                                updateLesson(lessonIndex, "title", e.target.value)
                            }
                            placeholder="Enter lesson title"
                        />

                        <label
                            htmlFor={`lesson-video-${lesson.id}`}
                            className="text-lg"
                        >
                            Lesson Video URL
                        </label>
                        <Input
                            id={`lesson-video-${lesson.id}`}
                            value={lesson.videoUrl}
                            onChange={(e) =>
                                updateLesson(lessonIndex, "videoUrl", e.target.value)
                            }
                            placeholder="Enter video URL"
                        />
                    </div>
                ))}
            </div>

            <Button
                type="button"
                onClick={addLesson}
                className="bg-[#7a8468] hover:bg-[#5F6A52]"
            >
                + Add Lesson
            </Button>
        </div>
    );
}