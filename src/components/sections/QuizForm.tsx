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
import Image from "next/image";
import { useState } from "react";

export default function QuizForm({
    chapter,
    updateChapter,
}: {
    chapter: Chapter;
    updateChapter: (updated: Chapter) => void;
}) {
    const [imgError, setImgError] = useState<string>("");
    const addQuiz = () => {
        const updated = { ...chapter };
        updated.quizzes.push({
            id: `${Date.now()}`,
            questions: [
                {
                    id: `${Date.now()}-q`,
                    title: "",
                    question_type: "multiple_choice",
                    options: [],
                },
            ],
        });
        updateChapter(updated);
    };

    const updateQuestionField = (
        quizIndex: number,
        questionIndex: number,
        field: "title" | "question_type",
        value: string
    ) => {
        const updated = { ...chapter };
        updated.quizzes[quizIndex].questions[questionIndex][field] = value as "multiple_choice" | "short_answer";

        if (field === "question_type") {
            updated.quizzes[quizIndex].questions[questionIndex].options =
                value === "multiple_choice"
                    ? []
                    : [{
                        id: `${Date.now()}-opt`,
                        text: "",
                        isCorrect: true,
                        imgUrl: "",
                    }];
        }

        updateChapter(updated);
    };

    const updateQuizContent = (
        quizIndex: number,
        questionIndex: number,
        value: string,
        type: "option",
        optionIndex?: number
    ) => {
        const updated = { ...chapter };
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
        <div className="relative flex">
            <div className="flex-1 pr-3 space-y-4">
                <p className="text-xl font-semibold">Quiz</p>
                {chapter.quizzes.map((quiz, quizIndex) => (
                    <div key={quiz.id} className="relative border border-gray-300 rounded-md px-2">
                        {quiz.questions.map((question, questionIndex) => (
                            <div key={question.id} className="flex flex-col gap-2 my-2">
                                <div className="flex items-center gap-4 mt-2">
                                    <Input
                                        value={question.title}
                                        onChange={(e) => updateQuestionField(quizIndex, questionIndex, "title", e.target.value)}
                                        placeholder="Question"
                                        className="flex-1"
                                    />
                                    <Select
                                        value={question.question_type}
                                        onValueChange={(value) =>
                                            updateQuestionField(quizIndex, questionIndex, "question_type", value)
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

                                {question.question_type === "short_answer" ? (
                                    <Textarea
                                        value={question.options[0]?.text || ""}
                                        onChange={(e) =>
                                            updateQuizContent(quizIndex, questionIndex, e.target.value, "option", 0)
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
                                            updated.quizzes[quizIndex].questions[questionIndex].options =
                                                updated.quizzes[quizIndex].questions[questionIndex].options.map((opt) => ({
                                                    ...opt,
                                                    isCorrect: opt.id === selectedId,
                                                }));
                                            updateChapter(updated);
                                        }}
                                    >
                                        {question.options.map((option, optionIndex) => (
                                            <div key={option.id}>
                                                <div className="flex items-center gap-3">
                                                    <RadioGroupItem value={option.id} id={`radio-${option.id}`} />
                                                    <Input
                                                        value={option.text}
                                                        onChange={(e) =>
                                                            updateQuizContent(quizIndex, questionIndex, e.target.value, "option", optionIndex)
                                                        }
                                                        placeholder={`Option ${optionIndex + 1}`}
                                                        className="flex-1"
                                                    />
                                                    <div className="flex items-center">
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
                                                                    if (file.size > 4 * 1024 * 1024) {
                                                                        setImgError("Image must be less than 4MB");
                                                                        return;
                                                                    }
                                                                    handleImageSelect(quizIndex, questionIndex, optionIndex, file);
                                                                    setImgError("");
                                                                }
                                                            }}

                                                        />
                                                    </div>
                                                    <TiDeleteOutline
                                                        className="text-gray-500 hover:text-[#7a8468]"
                                                        onClick={() => removeOption(quizIndex, questionIndex, optionIndex)}
                                                        aria-label="Delete option"
                                                        size={24}
                                                    />
                                                </div>
                                                {option.imgUrl && (
                                                    <Image
                                                        src={option.imgUrl}
                                                        width={40}
                                                        height={40}
                                                        alt="preview"
                                                        className="mt-1 w-[70%] object-cover rounded"
                                                    />
                                                )}
                                                {imgError && (
                                                    <p className="text-red-500 text-sm">{imgError}</p>
                                                )}
                                            </div>
                                        ))}
                                    </RadioGroup>
                                )}

                                {question.question_type === "multiple_choice" && (
                                    <Button
                                        type="button"
                                        onClick={() => addOption(quizIndex, questionIndex)}
                                        className="mt-2 bg-[#7a8468] hover:bg-[#5F6A52] text-white"
                                    >
                                        + Add Option
                                    </Button>
                                )}
                            </div>
                        ))}

                        <div className="flex justify-end border-t-2 border-t-gray-200 py-3">
                            <button
                                type="button"
                                onClick={() => removeQuiz(quizIndex)}
                                className="mr-3 text-gray-500 hover:text-gray-700"
                            >
                                <FaRegTrashAlt size={23} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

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
                    className="text-gray-700 border-gray-300 hover:bg-gray-100"
                    onClick={addQuiz}
                >
                    <IoMdAddCircleOutline size={20} className="mr-2" />
                    Add Quiz
                </Button>
            </div>
        </div>
    );
}
