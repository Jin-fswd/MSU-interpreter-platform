"use client";

import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { FaRegTrashAlt, FaYoutube, FaRegImage } from "react-icons/fa";
import { MdQuiz, MdDragHandle } from "react-icons/md";

import { TiDeleteOutline } from "react-icons/ti";
import { Chapter } from "@/types/Chapter";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Textarea } from "../ui/textarea";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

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

function DebouncedInput({
  value,
  onDebouncedChange,
  delay = 200,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "value" | "onChange"> & {
  value: string;
  onDebouncedChange: (value: string) => void;
  delay?: number;
}) {
  const [draft, setDraft] = useState(value);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <Input
      {...props}
      value={draft}
      onBlur={() => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        onDebouncedChange(draft);
      }}
      onChange={(e) => {
        const next = e.target.value;
        setDraft(next);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => onDebouncedChange(next), delay);
      }}
    />
  );
}

function DebouncedTextarea({
  value,
  onDebouncedChange,
  delay = 200,
  ...props
}: Omit<React.ComponentProps<typeof Textarea>, "value" | "onChange"> & {
  value: string;
  onDebouncedChange: (value: string) => void;
  delay?: number;
}) {
  const [draft, setDraft] = useState(value);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <Textarea
      {...props}
      value={draft}
      onBlur={() => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        onDebouncedChange(draft);
      }}
      onChange={(e) => {
        const next = e.target.value;
        setDraft(next);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => onDebouncedChange(next), delay);
      }}
    />
  );
}

export default function IntegratedForm({
  chapter,
  updateChapter,
}: {
  chapter: Chapter;
  updateChapter: (updated: Chapter | ((current: Chapter) => Chapter)) => void;
}) {
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverItemId, setDragOverItemId] = useState<string | null>(null);

  // 챕터의 lessons와 quizzes를 통합 아이템으로 변환 (메모이제이션으로 과도한 재계산 방지)
  const integratedItems = useMemo<IntegratedItem[]>(() => {
    const items: IntegratedItem[] = [];

    // lessons를 통합 아이템으로 변환
    chapter.lessons.forEach((lesson, index) => {
      items.push({
        id: lesson.id || `lesson-temp-${index}`,
        type: "lesson",
        order: lesson.order || index + 1, // 실제 order 값 사용, 없으면 index + 1
        title: lesson.title,
        videoUrl: lesson.videoUrl,
      });
    });

    // quizzes를 통합 아이템으로 변환
    chapter.quizzes.forEach((quiz, index) => {
      items.push({
        id: quiz.id || `quiz-temp-${index}`,
        type: "quiz",
        order: quiz.order || chapter.lessons.length + index + 1, // 실제 order 값 사용, 없으면 lessons 다음 순서
        title: quiz.title ?? "",
        questions: quiz.questions,
      });
    });

    return items.sort((a, b) => a.order - b.order);
  }, [chapter.lessons, chapter.quizzes]);

  // 통합 아이템을 다시 chapter의 lessons와 quizzes로 분리
  const updateChapterFromItems = (items: IntegratedItem[]) => {
    updateChapter((currentChapter) => {
      const updatedChapter = { ...currentChapter };
      const existingLessonsById = new Map(
        currentChapter.lessons.map((lesson) => [lesson.id, lesson])
      );
      const existingQuizzesById = new Map(
        currentChapter.quizzes.map((quiz) => [quiz.id, quiz])
      );

      updatedChapter.lessons = [];
      updatedChapter.quizzes = [];

      items.forEach((item, index) => {
        if (item.type === "lesson") {
          const existingLesson = existingLessonsById.get(item.id);
          updatedChapter.lessons.push({
            ...existingLesson,
            id: item.id,
            title: item.title || "",
            videoUrl: item.videoUrl || "",
            order: index + 1, // 통합 순서를 order로 설정
          });
        } else if (item.type === "quiz") {
          const existingQuiz = existingQuizzesById.get(item.id);
          updatedChapter.quizzes.push({
            ...existingQuiz,
            id: item.id,
            title: item.title ?? "",
            questions: item.questions || [],
            order: index + 1, // 통합 순서를 order로 설정
          });
        }
      });

      return updatedChapter;
    });
  };

  const addLesson = () => {
    const maxOrder =
      integratedItems.length > 0
        ? Math.max(...integratedItems.map((item) => item.order))
        : -1;
    const newItem: IntegratedItem = {
      id: `lesson-${Date.now()}`,
      type: "lesson",
      order: maxOrder + 1,
      title: "",
      videoUrl: "",
    };
    updateChapterFromItems([...integratedItems, newItem]);
  };

  const addQuiz = () => {
    const maxOrder =
      integratedItems.length > 0
        ? Math.max(...integratedItems.map((item) => item.order))
        : -1;
    const newItem: IntegratedItem = {
      id: `quiz-${Date.now()}`,
      type: "quiz",
      order: maxOrder + 1,
      title: "",
      questions: [
        {
          id: `question-${Date.now()}`,
          title: "",
          question_type: "multiple_choice",
          options: [],
        },
      ],
    };
    updateChapterFromItems([...integratedItems, newItem]);
  };

  const removeItem = (itemId: string) => {
    const items = integratedItems.filter((item) => item.id !== itemId);
    // order 재정렬
    const reorderedItems = items.map((item, index) => ({
      ...item,
      order: index + 1,
    }));
    updateChapterFromItems(reorderedItems);
  };

  const updateItem = (itemId: string, field: string, value: string) => {
    const updatedItems = integratedItems.map((item) => {
      if (item.id === itemId) {
        return { ...item, [field]: value };
      }
      return item;
    });
    updateChapterFromItems(updatedItems);
  };

  // 퀴즈 관련 편집 함수들
  const updateQuizQuestion = (
    itemId: string,
    questionIndex: number,
    field: "title" | "question_type",
    value: string
  ) => {
    const updatedItems = integratedItems.map((item) => {
      if (item.id === itemId && item.type === "quiz" && item.questions) {
        const updatedQuestions = [...item.questions];
        updatedQuestions[questionIndex] = {
          ...updatedQuestions[questionIndex],
          [field]: value as "multiple_choice" | "short_answer",
        };

        if (field === "question_type") {
          updatedQuestions[questionIndex].options =
            value === "multiple_choice"
              ? []
              : [
                  {
                    id: `${Date.now()}-opt`,
                    text: "",
                    isCorrect: true,
                    imgUrl: "",
                  },
                ];
        }

        return { ...item, questions: updatedQuestions };
      }
      return item;
    });
    updateChapterFromItems(updatedItems);
  };

  const updateQuizOption = (
    itemId: string,
    questionIndex: number,
    optionIndex: number,
    value: string
  ) => {
    const updatedItems = integratedItems.map((item) => {
      if (item.id === itemId && item.type === "quiz" && item.questions) {
        const updatedQuestions = [...item.questions];
        updatedQuestions[questionIndex].options[optionIndex].text = value;
        return { ...item, questions: updatedQuestions };
      }
      return item;
    });
    updateChapterFromItems(updatedItems);
  };

  const addQuizOption = (itemId: string, questionIndex: number) => {
    const updatedItems = integratedItems.map((item) => {
      if (item.id === itemId && item.type === "quiz" && item.questions) {
        const updatedQuestions = [...item.questions];
        updatedQuestions[questionIndex].options.push({
          id: `temp-${Date.now()}`,
          text: "",
          isCorrect: false,
          imgUrl: "",
        });
        return { ...item, questions: updatedQuestions };
      }
      return item;
    });
    updateChapterFromItems(updatedItems);
  };

  const removeQuizOption = (
    itemId: string,
    questionIndex: number,
    optionIndex: number
  ) => {
    const updatedItems = integratedItems.map((item) => {
      if (item.id === itemId && item.type === "quiz" && item.questions) {
        const updatedQuestions = [...item.questions];
        updatedQuestions[questionIndex].options.splice(optionIndex, 1);
        return { ...item, questions: updatedQuestions };
      }
      return item;
    });
    updateChapterFromItems(updatedItems);
  };

  const addQuestionToQuiz = (itemId: string) => {
    const updatedItems = integratedItems.map((item) => {
      if (item.id === itemId && item.type === "quiz" && item.questions) {
        const updatedQuestions = [
          ...item.questions,
          {
            id: `question-${Date.now()}`,
            title: "",
            question_type: "multiple_choice" as const,
            options: [],
          },
        ];
        return { ...item, questions: updatedQuestions };
      }
      return item;
    });
    updateChapterFromItems(updatedItems);
  };

  const removeQuestionFromQuiz = (itemId: string, questionIndex: number) => {
    const updatedItems = integratedItems.map((item) => {
      if (item.id === itemId && item.type === "quiz" && item.questions) {
        const updatedQuestions = [...item.questions];
        updatedQuestions.splice(questionIndex, 1);
        return { ...item, questions: updatedQuestions };
      }
      return item;
    });
    updateChapterFromItems(updatedItems);
  };

  const toggleCorrectOption = (
    itemId: string,
    questionIndex: number,
    selectedOptionId: string,
    checked: boolean
  ) => {
    const updatedItems = integratedItems.map((item) => {
      if (item.id === itemId && item.type === "quiz" && item.questions) {
        const updatedQuestions = [...item.questions];
        updatedQuestions[questionIndex].options = updatedQuestions[
          questionIndex
        ].options.map((opt) => ({
          ...opt,
          isCorrect: opt.id === selectedOptionId ? checked : opt.isCorrect,
        }));
        return { ...item, questions: updatedQuestions };
      }
      return item;
    });
    updateChapterFromItems(updatedItems);
  };

  const handleImageSelect = (
    itemId: string,
    questionIndex: number,
    optionIndex: number,
    file: File
  ) => {
    const imageUrl = URL.createObjectURL(file);
    const updatedItems = integratedItems.map((item) => {
      if (item.id === itemId && item.type === "quiz" && item.questions) {
        const updatedQuestions = [...item.questions];
        updatedQuestions[questionIndex].options[optionIndex].imgUrl = imageUrl;
        return { ...item, questions: updatedQuestions };
      }
      return item;
    });
    updateChapterFromItems(updatedItems);
  };

  // 드래그 앤 드롭 핸들러
  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    setDraggedItemId(itemId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", itemId);
  };

  const handleDragOver = (e: React.DragEvent, targetItemId?: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (targetItemId && targetItemId !== draggedItemId) {
      setDragOverItemId(targetItemId);
    }
  };

  const handleDragEnter = (e: React.DragEvent, targetItemId?: string) => {
    e.preventDefault();
    if (targetItemId && targetItemId !== draggedItemId) {
      setDragOverItemId(targetItemId);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    // Only clear if we're leaving the entire drag container
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragOverItemId(null);
    }
  };

  const handleDrop = (e: React.DragEvent, targetItemId: string) => {
    e.preventDefault();
    e.stopPropagation();

    const draggedId = e.dataTransfer.getData("text/plain") || draggedItemId;

    if (!draggedId || draggedId === targetItemId) {
      setDraggedItemId(null);
      return;
    }

    const draggedIndex = integratedItems.findIndex((item) => item.id === draggedId);
    const targetIndex = integratedItems.findIndex((item) => item.id === targetItemId);

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedItemId(null);
      return;
    }

    // 아이템 순서 변경
    const newItems = [...integratedItems];
    const [draggedItem] = newItems.splice(draggedIndex, 1);
    newItems.splice(targetIndex, 0, draggedItem);

    // order 값 재할당
    const reorderedItems = newItems.map((item, index) => ({
      ...item,
      order: index + 1,
    }));

    updateChapterFromItems(reorderedItems);
    setDraggedItemId(null);
  };

  const handleDragEnd = () => {
    setDraggedItemId(null);
    setDragOverItemId(null);
  };

  return (
    <div className="relative flex">
      <div className="flex-1 pr-3 space-y-4">
        <p className="text-xl font-semibold">Integrated Course Content</p>
        <p className="text-sm text-gray-600">
          Drag and drop items to reorder them. Mix videos and quizzes as needed.
        </p>

        {integratedItems.map((item) => (
          <div key={item.id} className="relative">
            {/* 드롭 영역 표시기 */}
            {draggedItemId &&
              draggedItemId !== item.id &&
              dragOverItemId === item.id && (
                <div className="absolute -top-2 left-0 right-0 h-1 bg-blue-500 rounded-full z-10" />
              )}

            <div
              draggable
              onDragStart={(e) => handleDragStart(e, item.id)}
              onDragOver={(e) => handleDragOver(e, item.id)}
              onDragEnter={(e) => handleDragEnter(e, item.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, item.id)}
              onDragEnd={handleDragEnd}
              className={`relative border border-gray-300 rounded-md p-4 cursor-move transition-all duration-200 ${
                draggedItemId === item.id
                  ? "opacity-50 scale-95 rotate-1"
                  : dragOverItemId === item.id
                  ? "border-blue-400 shadow-lg transform scale-105"
                  : "hover:shadow-md"
              } ${
                item.type === "lesson"
                  ? "border-blue-200 bg-blue-50 hover:border-blue-300"
                  : "border-green-200 bg-green-50 hover:border-green-300"
              }`}
            >
              {/* 드래그 핸들 */}
              <div
                className="absolute top-2 left-2 cursor-move text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-200 transition-colors"
                onMouseDown={(e) => e.stopPropagation()}
              >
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
                    <DebouncedInput
                      value={item.title || ""}
                      onDebouncedChange={(value) =>
                        updateItem(item.id, "title", value)
                      }
                      placeholder="Lesson title"
                      className="w-full"
                    />
                    <DebouncedInput
                      value={item.videoUrl || ""}
                      onDebouncedChange={(value) =>
                        updateItem(item.id, "videoUrl", value)
                      }
                      placeholder="YouTube URL"
                      className="w-full"
                    />
                  </div>
                ) : (
                  /* 퀴즈 콘텐츠 */
                    <div className="space-y-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                      <div className="space-y-2 flex-1 min-w-0">
                        <h4 className="font-medium text-green-700">Quiz</h4>
                        <DebouncedInput
                          value={item.title || ""}
                          onDebouncedChange={(value) =>
                            updateItem(item.id, "title", value)
                          }
                          placeholder="Quiz title"
                          className="w-full"
                        />
                      </div>
                      <Button
                        type="button"
                        onClick={() => addQuestionToQuiz(item.id)}
                        className="text-xs bg-green-600 hover:bg-green-700 text-white px-2 py-1 shrink-0 self-start sm:mt-7"
                      >
                        + Add Question
                      </Button>
                    </div>

                    {item.questions?.map((question, questionIndex) => (
                      <div
                        key={question.id}
                        className="border border-gray-200 rounded-md p-3 bg-white"
                      >
                        <div className="flex items-center gap-4 mb-3">
                          <DebouncedInput
                            value={question.title}
                            onDebouncedChange={(value) =>
                              updateQuizQuestion(
                                item.id,
                                questionIndex,
                                "title",
                                value
                              )
                            }
                            placeholder="Question"
                            className="flex-1"
                          />
                          <Select
                            value={question.question_type}
                            onValueChange={(value) =>
                              updateQuizQuestion(
                                item.id,
                                questionIndex,
                                "question_type",
                                value
                              )
                            }
                          >
                            <SelectTrigger className="w-[180px]">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="multiple_choice">
                                Multiple Choice
                              </SelectItem>
                              <SelectItem value="short_answer">
                                Short Answer
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <button
                            type="button"
                            onClick={() =>
                              removeQuestionFromQuiz(item.id, questionIndex)
                            }
                            className="text-red-500 hover:text-red-700"
                          >
                            <FaRegTrashAlt size={14} />
                          </button>
                        </div>

                        {question.question_type === "short_answer" ? (
                          <DebouncedTextarea
                            value={question.options[0]?.text || ""}
                            onDebouncedChange={(value) =>
                              updateQuizOption(
                                item.id,
                                questionIndex,
                                0,
                                value
                              )
                            }
                            placeholder="Write a short answer here..."
                            className="w-full"
                          />
                        ) : (
                          <div className="space-y-2">
                            <p className="text-xs text-gray-600">
                              Mark one or more correct answers.
                            </p>
                            {question.options.map((option, optionIndex) => (
                              <div
                                key={option.id}
                                className="flex items-center gap-3"
                              >
                                <Checkbox
                                  checked={option.isCorrect}
                                  onCheckedChange={(checked) =>
                                    toggleCorrectOption(
                                      item.id,
                                      questionIndex,
                                      option.id,
                                      checked === true
                                    )
                                  }
                                  aria-label={`Mark option ${optionIndex + 1} as correct`}
                                />
                                <DebouncedInput
                                  value={option.text}
                                  onDebouncedChange={(value) =>
                                    updateQuizOption(
                                      item.id,
                                      questionIndex,
                                      optionIndex,
                                      value
                                    )
                                  }
                                  placeholder={`Option ${optionIndex + 1}`}
                                  className="flex-1"
                                />
                                <label htmlFor={`img-${option.id}`}>
                                  <FaRegImage
                                    className="cursor-pointer text-gray-500 hover:text-gray-700"
                                    size={20}
                                  />
                                  <input
                                    id={`img-${option.id}`}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        handleImageSelect(
                                          item.id,
                                          questionIndex,
                                          optionIndex,
                                          file
                                        );
                                      }
                                    }}
                                  />
                                </label>
                                <button
                                  type="button"
                                  onClick={() =>
                                    removeQuizOption(
                                      item.id,
                                      questionIndex,
                                      optionIndex
                                    )
                                  }
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <TiDeleteOutline size={20} />
                                </button>
                              </div>
                            ))}

                            <Button
                              type="button"
                              onClick={() =>
                                addQuizOption(item.id, questionIndex)
                              }
                              className="mt-2 bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1"
                            >
                              + Add Option
                            </Button>
                          </div>
                        )}

                        {question.options.some((opt) => opt.imgUrl) && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {question.options
                              .filter((opt) => opt.imgUrl)
                              .map((option) => (
                                <Image
                                  key={option.id}
                                  src={option.imgUrl}
                                  width={60}
                                  height={60}
                                  alt="preview"
                                  className="object-cover rounded border"
                                />
                              ))}
                          </div>
                        )}
                      </div>
                    ))}

                    {(!item.questions || item.questions.length === 0) && (
                      <div className="text-center py-4 text-gray-500 text-sm">
                        No questions added yet. Click &quot;Add Question&quot;
                        to start.
                      </div>
                    )}
                  </div>
                )}
              </div>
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
            updateChapter((currentChapter) => ({
              ...currentChapter,
              pass_score: parseInt(e.target.value, 10) || 0,
            }));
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
