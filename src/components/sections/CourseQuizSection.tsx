import { QuizWithOptions } from "@/types/QuizWOptions"
import { Loader2Icon } from "lucide-react"
import { Button } from "../ui/button"

interface Option {
    id: number;
    option_text: string;
    is_correct: number;
}

export default function CourseQuizSection({
    timeLeft,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    quiz,
    userAnswers,
    handleCheckboxChange,
    handleTextChange,
    nextQuestion,
    isSubmitting,
    showSubmitConfirmation,
    setSubmitConfirm,
    cancelSubmit
}: {
    timeLeft: number,
    currentQuestionIndex: number,
    setCurrentQuestionIndex: (index: number) => void,
    quiz: QuizWithOptions[],
    userAnswers: { [questionId: number]: string | string[] },
    handleCheckboxChange: (
        questionId: number,
        optionText: string,
        checked: boolean,
        allowMultiple: boolean
    ) => void,
    handleTextChange: (questionId: number, value: string) => void,
    nextQuestion: () => void,
    isSubmitting: boolean,
    showSubmitConfirmation: boolean,
    setSubmitConfirm: (bool: boolean) => void,
    cancelSubmit: () => void,
}) {
    const currentQuestion = quiz[currentQuestionIndex];
    const allowsMultipleSelection =
        currentQuestion.question_type === "multiple_choice" &&
        currentQuestion.options.filter((opt) => opt.is_correct === 1).length > 1;
    const currentAnswer = userAnswers[currentQuestion.id];

    return (
        <>
            {showSubmitConfirmation && (
                <div className="fixed inset-0 flex items-end md:items-center justify-center z-20 overflow-y-auto">
                    <div
                        className="absolute inset-0 bg-black opacity-50"
                    //   onClick={handleClosePopup}
                    ></div>
                    <div className="z-30 bg-white rounded-t-lg md:rounded-lg w-full md:mx-8 max-h-[90vh] overflow-hidden relative">
                        <div className="overflow-y-auto max-h-[calc(90vh-90px)]">
                            <div className="w-full max-w-6xl mx-auto px-4 mb-12">
                                <div className="flex flex-col gap-12 w-full h-full py-8 rounded-lg bg-white items-center justify-center text-black">
                                    <h1 className="font-semibold text-xl md:text-2xl text-center">
                                        Some questions are unanswered. Are you sure you want to submit?
                                    </h1>
                                    <div className="flex gap-4 mt-6 justify-center">
                                        <button
                                            onClick={() => setSubmitConfirm(true)}
                                            className="px-4 py-2 bg-[#717F64] text-white rounded hover:bg-[#5F6A52]"
                                        >
                                            Yes, submit anyway
                                        </button>
                                        <button
                                            onClick={() => cancelSubmit()}
                                            className="px-4 py-2 bg-gray-200 text-black rounded hover:bg-gray-300"
                                        >
                                            No, back to quiz
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <div className="mb-6 text-gray-600 text-sm flex justify-between items-center">
                <div>Questions No: <b>{currentQuestionIndex + 1}/{quiz.length}</b></div>
                <div>Time remaining: <b>{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</b></div>
            </div>

            <div className="flex flex-wrap gap-1 mb-6">
                {quiz.map((question, idx) => {
                    const questionId = question.id;
                    const isCurrent = idx === currentQuestionIndex;
                    const hasAnswered = userAnswers[questionId] !== undefined &&
                        userAnswers[questionId] !== "" &&
                        (!Array.isArray(userAnswers[questionId]) || userAnswers[questionId].length > 0);

                    const baseStyle = "w-8 h-8 rounded-full flex items-center justify-center border text-sm font-medium";

                    const style = isCurrent
                        ? "bg-[#717F64] text-white"
                        : hasAnswered
                            ? "bg-[#D5DCCD] text-[#171740] border-[#D5DCCD]"
                            : "border-[#717F64] text-[#717F64]";

                    return (
                        <button
                            key={idx}
                            onClick={() => setCurrentQuestionIndex(idx)}
                            className={`${baseStyle} ${style}`}
                        >
                            {idx + 1}
                        </button>
                    );
                })}

            </div>



            <h3 className="text-lg font-semibold mb-2 text-black">
                {currentQuestion.question_text}
            </h3>

            <p className="text-sm text-gray-600 mb-4">
                {
                    currentQuestion.question_type === "multiple_choice"
                        ? allowsMultipleSelection
                            ? "Choose all correct answers:"
                            : "Choose the correct answer:"
                        : "Wirte the correct answer below:"
                }
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {currentQuestion.options.map((opt: Option, i: number) => (
                    currentQuestion.question_type === "multiple_choice" ? (
                        <label key={i} className="flex items-center gap-2 p-4 border rounded-md cursor-pointer hover:bg-gray-50">
                            <input
                                type={allowsMultipleSelection ? "checkbox" : "radio"}
                                name={`question-${currentQuestion.id}`}
                                checked={
                                    allowsMultipleSelection
                                        ? Array.isArray(currentAnswer) &&
                                          currentAnswer.includes(opt.option_text)
                                        : currentAnswer === opt.option_text
                                }
                                onChange={(e) =>
                                    handleCheckboxChange(
                                        currentQuestion.id,
                                        opt.option_text,
                                        e.target.checked,
                                        allowsMultipleSelection
                                    )
                                }
                            />
                            <span className="text-black">{opt.option_text}</span>
                        </label>
                    ) : (
                        <label key={i} className="flex items-center h-12 border rounded-md cursor-pointer hover:bg-gray-50">
                            <input
                                type="text"
                                value={typeof currentAnswer === "string" ? currentAnswer : ""}
                                onChange={(e) => handleTextChange(currentQuestion.id, e.target.value)}
                                className="w-full h-full px-2"
                            />
                        </label>
                    )
                ))}
            </div>

            <div className="flex justify-between">
                {currentQuestionIndex > 0 && (
                    <Button
                        onClick={() => setCurrentQuestionIndex(currentQuestionIndex - 1)}
                        className="px-6 py-2 bg-[#717F64] text-white rounded hover:bg-[#5F6A52]"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2Icon className="animate-spin mr-2 inline" />
                                Submitting...
                            </>
                        ) : (
                            "Prev"
                        )}
                    </Button>
                )}
                <Button
                    onClick={nextQuestion}
                    className="px-6 py-2 bg-[#717F64] text-white rounded hover:bg-[#5F6A52]"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <>
                            <Loader2Icon className="animate-spin mr-2 inline" />
                            Submitting...
                        </>
                    ) : (
                        currentQuestionIndex === quiz.length - 1 ? "Submit" : "Next"
                    )}
                </Button>
            </div>
        </>
    )
}