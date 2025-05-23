'use client';

import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { FaRegTrashAlt } from "react-icons/fa";
import { IoMdAddCircleOutline } from "react-icons/io";
import { FaRegImage } from "react-icons/fa6";
import { TiDeleteOutline } from "react-icons/ti";
import { Chapter } from "@/types/Chapter";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from "@/components/ui/select";
import { Textarea } from "../ui/textarea";

export default function QuizForm({
    chapter,
    updateChapter,
}: {
    chapter: Chapter;
    updateChapter: (updated: Chapter) => void;
}) {
    type QuestionType = "multiple_choice" | "short_answer";

    const addQuiz = () => {
        const updated = { ...chapter };
        updated.quizzes.push({
            id: `${Date.now()}`,
            title: "",
            question_type: "multiple_choice",
            questions: [
                {
                    id: `${Date.now()}-q`,
                    question: "",
                    options: [],
                },
            ],
        });
        updateChapter(updated);
    };

    const updateQuizField = (
        index: number,
        field: "title" | "question_type",
        value: string
    ) => {
        const updated = { ...chapter };

        if (field === "question_type") {
            const newType = value as QuestionType;
            updated.quizzes[index].question_type = newType;

            updated.quizzes[index].questions = [
                {
                    id: `${Date.now()}-q`,
                    question: "",
                    options: newType === "multiple_choice"
                        ? []
                        : [{
                            id: `${Date.now()}-opt`,
                            text: "",
                            isCorrect: true,
                            imgUrl: "",
                        }],
                },
            ];
        } else {
            updated.quizzes[index][field] = value;
        }

        updateChapter(updated);
    };


    const updateQuizContent = (
        quizIndex: number,
        questionIndex: number,
        value: string,
        type: "question" | "option",
        optionIndex?: number
    ) => {
        const updated = { ...chapter };

        if (type === "question") {
            updated.quizzes[quizIndex].questions[questionIndex].question = value;
        }

        if (type === "option" && optionIndex !== undefined) {
            updated.quizzes[quizIndex].questions[questionIndex].options[optionIndex].text = value;
        }

        updateChapter(updated);
    };


    const addOption = (quizIndex: number, questionIndex: number) => {
        const updated = { ...chapter };
        updated.quizzes[quizIndex].questions[questionIndex].options.push({
            id: `${Date.now()}`,
            text: "",
            isCorrect: false,
            imgUrl: "",
        });
        updateChapter(updated);
    };

    const removeOption = (quizIndex: number, questionIndex: number, optionIndex: number) => {
        const updated = { ...chapter };
        updated.quizzes[quizIndex].questions[questionIndex].options.splice(optionIndex, 1);
        updateChapter(updated);
    };

    const removeQuiz = (index: number) => {
        const updated = { ...chapter };
        updated.quizzes.splice(index, 1);
        updateChapter(updated);
    };

    const handleImageSelect = (
        quizIndex: number,
        questionIndex: number,
        optionIndex: number,
        file: File
    ) => {
        const imageUrl = URL.createObjectURL(file);
        const updated = { ...chapter };
        updated.quizzes[quizIndex].questions[questionIndex].options[optionIndex].imgUrl = imageUrl;
        updateChapter(updated);
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <p className="text-xl">Quiz</p>
                <button
                    type="button"
                    className="text-gray-500 hover:text-gray-600"
                    onClick={addQuiz}
                >
                    <IoMdAddCircleOutline size={24} />
                </button>
            </div>

            {chapter.quizzes.map((quiz, index) => (
                <div key={quiz.id} className="relative border border-gray-300 rounded-md px-2">
                    <div className="flex flex-col gap-2 my-2">
                        <div className="flex items-center gap-4 mt-2">
                            <Input
                                id={`quiz-title-${quiz.id}`}
                                value={quiz.title}
                                onChange={(e) =>
                                    updateQuizField(index, "title", e.target.value)
                                }
                                placeholder="Untitled Question"
                                className="flex-1"
                            />
                            <Select
                                value={quiz.question_type}
                                onValueChange={(value) =>
                                    updateQuizField(index, "question_type", value)
                                }
                            >
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                                    <SelectItem value="short_answer">Short Answer</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {quiz.questions.map((question, questionIndex) => (
                            <div key={question.id} className="mt-4 space-y-2">
                                {quiz.question_type === "short_answer" ? (
                                    <Textarea
                                        value={question.options[0]?.text || ""}
                                        onChange={(e) =>
                                            updateQuizContent(index, questionIndex, e.target.value, "option", 0)
                                        }
                                        placeholder="Write a short answer here..."
                                        className="w-full"
                                    />
                                ) : (
                                    <RadioGroup
                                        className="space-y-2"
                                        value={question.options.find((opt) => opt.isCorrect)?.id || ""}
                                        onValueChange={(selectedId) => {
                                            const updated = { ...chapter };
                                            updated.quizzes[index].questions[questionIndex].options =
                                                updated.quizzes[index].questions[questionIndex].options.map((opt) => ({
                                                    ...opt,
                                                    isCorrect: opt.id === selectedId,
                                                }));
                                            updateChapter(updated);
                                        }}
                                    >
                                        {question.options.map((option, optionIndex) => (
                                            <>
                                                <div key={option.id} className="flex items-center gap-3">
                                                    <RadioGroupItem value={option.id} id={`radio-${option.id}`} />
                                                    <Input
                                                        value={option.text}
                                                        onChange={(e) =>
                                                            updateQuizContent(index, questionIndex, e.target.value, "option", optionIndex)
                                                        }
                                                        placeholder={`Option ${optionIndex + 1}`}
                                                        className="flex-1"
                                                    />

                                                    <div className="relative">
                                                        <button
                                                            type="button"
                                                            className="text-gray-500 hover:text-[#7a8468]"
                                                            aria-label="Insert image"
                                                            onClick={() =>
                                                                document.getElementById(`file-${quiz.id}-${questionIndex}-${optionIndex}`)?.click()
                                                            }
                                                        >
                                                            <FaRegImage size={20} />
                                                        </button>
                                                        <input
                                                            id={`file-${quiz.id}-${questionIndex}-${optionIndex}`}
                                                            type="file"
                                                            accept="image/*"
                                                            className="hidden"
                                                            onChange={(e) => {
                                                                const file = e.target.files?.[0];
                                                                if (file) {
                                                                    handleImageSelect(index, questionIndex, optionIndex, file);
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className="text-gray-500 hover:text-[#7a8468]"
                                                        onClick={() => removeOption(index, questionIndex, optionIndex)}
                                                        aria-label="Delete option"
                                                    >
                                                        <TiDeleteOutline size={24} />
                                                    </button>
                                                </div>
                                                {option.imgUrl && (
                                                    <img
                                                        src={option.imgUrl}
                                                        alt="preview"
                                                        className="mt-1 w-[70%] object-cover rounded"
                                                    />
                                                )}
                                            </>
                                        ))}
                                    </RadioGroup>
                                )}
                                {quiz.question_type === "multiple_choice" && (
                                    <Button
                                        type="button"
                                        onClick={() => addOption(index, questionIndex)}
                                        className="mt-2 bg-[#7a8468] hover:bg-[#5F6A52] text-white"
                                    >
                                        + Add Option
                                    </Button>
                                )}
                            </div>
                        ))}

                    </div>

                    <div className="flex justify-end border-t-2 border-t-gray-200 py-3">
                        <button
                            type="button"
                            onClick={() => removeQuiz(index)}
                            className="mr-3 text-gray-500 hover:text-gray-700"
                        >
                            <FaRegTrashAlt size={23} />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
