"use client";

import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { FaRegTrashAlt, FaYoutube } from "react-icons/fa";
import { MdQuiz, MdDragHandle } from "react-icons/md";
import { Chapter } from "@/types/Chapter";
import { useState } from "react";

// 통합 콘텐츠 아이템 타입 정의
type IntegratedItem = {
  id: string;
  type: "lesson" | "quiz";
  order: number;
  // lesson 타입일 때
  title?: string;
  videoUrl?: string;
  // quiz 타입일 때
  questions?: {
    id?: string;
    title: string;
    question_type: "multiple_choice" | "short_answer";
    options: {
      id: string;
      text: string;
      isCorrect: boolean;
      imgUrl: string;
    }[];
  }[];
};

export default function IntegratedForm({
  chapter,
  updateChapter,
}: {
  chapter: Chapter;
  updateChapter: (updated: Chapter) => void;
}) {
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);

  // 챕터의 lessons와 quizzes를 통합 아이템으로 변환
  const getIntegratedItems = (): IntegratedItem[] => {
    const items: IntegratedItem[] = [];
    let currentOrder = 0;

    // lessons를 통합 아이템으로 변환
    chapter.lessons.forEach((lesson, index) => {
      items.push({
        id: lesson.id || `lesson-${Date.now()}-${index}`,
        type: "lesson",
        order: currentOrder++,
        title: lesson.title,
        videoUrl: lesson.videoUrl,
      });
    });

    // quizzes를 통합 아이템으로 변환
    chapter.quizzes.forEach((quiz, index) => {
      items.push({
        id: quiz.id || `quiz-${Date.now()}-${index}`,
        type: "quiz",
        order: currentOrder++,
        questions: quiz.questions,
      });
    });

    return items.sort((a, b) => a.order - b.order);
  };

  // 통합 아이템을 다시 chapter의 lessons와 quizzes로 분리
  const updateChapterFromItems = (items: IntegratedItem[]) => {
    const updatedChapter = { ...chapter };
    updatedChapter.lessons = [];
    updatedChapter.quizzes = [];

    items.forEach((item) => {
      if (item.type === "lesson") {
        updatedChapter.lessons.push({
          id: item.id,
          title: item.title || "",
          videoUrl: item.videoUrl || "",
        });
      } else if (item.type === "quiz") {
        updatedChapter.quizzes.push({
          id: item.id,
          questions: item.questions || [],
        });
      }
    });

    updateChapter(updatedChapter);
  };

  const addLesson = () => {
    const items = getIntegratedItems();
    const maxOrder =
      items.length > 0 ? Math.max(...items.map((item) => item.order)) : -1;
    const newItem: IntegratedItem = {
      id: `lesson-${Date.now()}`,
      type: "lesson",
      order: maxOrder + 1,
      title: "",
      videoUrl: "",
    };
    updateChapterFromItems([...items, newItem]);
  };

  const addQuiz = () => {
    const items = getIntegratedItems();
    const maxOrder =
      items.length > 0 ? Math.max(...items.map((item) => item.order)) : -1;
    const newItem: IntegratedItem = {
      id: `quiz-${Date.now()}`,
      type: "quiz",
      order: maxOrder + 1,
      questions: [
        {
          id: `question-${Date.now()}`,
          title: "",
          question_type: "multiple_choice",
          options: [],
        },
      ],
    };
    updateChapterFromItems([...items, newItem]);
  };

  const removeItem = (itemId: string) => {
    const items = getIntegratedItems().filter((item) => item.id !== itemId);
    // order 재정렬
    const reorderedItems = items.map((item, index) => ({
      ...item,
      order: index,
    }));
    updateChapterFromItems(reorderedItems);
  };

  const updateItem = (itemId: string, field: string, value: string) => {
    const items = getIntegratedItems();
    const updatedItems = items.map((item) => {
      if (item.id === itemId) {
        return { ...item, [field]: value };
      }
      return item;
    });
    updateChapterFromItems(updatedItems);
  };

  // 드래그 앤 드롭 핸들러
  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    setDraggedItemId(itemId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetItemId: string) => {
    e.preventDefault();

    if (!draggedItemId || draggedItemId === targetItemId) {
      setDraggedItemId(null);
      return;
    }

    const items = getIntegratedItems();
    const draggedIndex = items.findIndex((item) => item.id === draggedItemId);
    const targetIndex = items.findIndex((item) => item.id === targetItemId);

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedItemId(null);
      return;
    }

    // 아이템 순서 변경
    const newItems = [...items];
    const [draggedItem] = newItems.splice(draggedIndex, 1);
    newItems.splice(targetIndex, 0, draggedItem);

    // order 값 재할당
    const reorderedItems = newItems.map((item, index) => ({
      ...item,
      order: index,
    }));

    updateChapterFromItems(reorderedItems);
    setDraggedItemId(null);
  };

  const integratedItems = getIntegratedItems();

  return (
    <div className="relative flex">
      <div className="flex-1 pr-3 space-y-4">
        <p className="text-xl font-semibold">Integrated Course Content</p>
        <p className="text-sm text-gray-600">
          Drag and drop items to reorder them. Mix videos and quizzes as needed.
        </p>

        {integratedItems.map((item) => (
          <div
            key={item.id}
            draggable
            onDragStart={(e) => handleDragStart(e, item.id)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, item.id)}
            className={`relative border border-gray-300 rounded-md p-4 ${
              draggedItemId === item.id ? "opacity-50" : ""
            } ${
              item.type === "lesson"
                ? "border-blue-200 bg-blue-50"
                : "border-green-200 bg-green-50"
            }`}
          >
            {/* 드래그 핸들 */}
            <div className="absolute top-2 left-2 cursor-move text-gray-400 hover:text-gray-600">
              <MdDragHandle size={20} />
            </div>

            {/* 콘텐츠 타입 아이콘 */}
            <div className="absolute top-2 right-12 text-gray-600">
              {item.type === "lesson" ? <FaYoutube /> : <MdQuiz />}
            </div>

            {/* 삭제 버튼 */}
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              className="absolute top-2 right-2 text-gray-500 hover:text-red-500"
            >
              <FaRegTrashAlt size={16} />
            </button>

            <div className="ml-8 mr-8">
              {item.type === "lesson" ? (
                /* 레슨 콘텐츠 */
                <div className="space-y-3">
                  <h4 className="font-medium text-blue-700">Video Lesson</h4>
                  <Input
                    value={item.title || ""}
                    onChange={(e) =>
                      updateItem(item.id, "title", e.target.value)
                    }
                    placeholder="Lesson title"
                    className="w-full"
                  />
                  <Input
                    value={item.videoUrl || ""}
                    onChange={(e) =>
                      updateItem(item.id, "videoUrl", e.target.value)
                    }
                    placeholder="YouTube URL"
                    className="w-full"
                  />
                </div>
              ) : (
                /* 퀴즈 콘텐츠 */
                <div className="space-y-3">
                  <h4 className="font-medium text-green-700">Quiz</h4>
                  <div className="text-sm text-gray-600">
                    Quiz questions can be managed in detail after saving the
                    chapter. For now, this represents a quiz section in your
                    course.
                  </div>
                  <div className="text-xs text-green-600">
                    {item.questions?.length || 0} question(s) configured
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {integratedItems.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No content added yet. Use the buttons on the right to add videos or
            quizzes.
          </div>
        )}
      </div>

      {/* 사이드바 버튼들 */}
      <div className="hidden lg:flex flex-col gap-3 w-[180px] sticky top-4 right-0 h-fit">
        <Input
          id="Pass_Score"
          name="Pass_Score"
          type="number"
          placeholder="Pass Score"
          value={chapter.pass_score || 0}
          onChange={(e) => {
            const updated = {
              ...chapter,
              pass_score: parseInt(e.target.value, 10) || 0,
            };
            updateChapter(updated);
          }}
          className="w-full"
        />
        <Button
          type="button"
          variant="outline"
          className="text-blue-700 border-blue-300 hover:bg-blue-100"
          onClick={addLesson}
        >
          <FaYoutube className="mr-2" size={16} />
          Add Video
        </Button>
        <Button
          type="button"
          variant="outline"
          className="text-green-700 border-green-300 hover:bg-green-100"
          onClick={addQuiz}
        >
          <MdQuiz className="mr-2" size={16} />
          Add Quiz
        </Button>
      </div>
    </div>
  );
}
