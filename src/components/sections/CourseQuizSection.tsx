import { QuizWithOptions } from "@/types/QuizWOptions"
import { Loader2Icon } from "lucide-react"
import { Button } from "../ui/button"

interface Option {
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
}: {
    timeLeft: number,
    currentQuestionIndex: number,
    setCurrentQuestionIndex: (index: number) => void,
    quiz: QuizWithOptions[],
    userAnswers: { [questionId: number]: string | string[] },
    handleCheckboxChange: (questionId: number, option_text: string) => void,
    handleTextChange: (questionId: number, value: string) => void,
    nextQuestion: () => void,
    isSubmitting: boolean,
}) {
    return (
        <>
            <div className="mb-6 text-gray-600 text-sm flex justify-between items-center">
                <div>Questions No: <b>{currentQuestionIndex + 1}/{quiz.length}</b></div>
                <div>Time remaining: <b>{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</b></div>
            </div>

            <div className="flex flex-wrap gap-1 mb-6">
                {quiz.map((_, idx) => (
                    <button
                        key={idx}
                        onClick={() => setCurrentQuestionIndex(idx)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center border text-sm font-medium
        ${idx === currentQuestionIndex
                                ? "bg-[#717F64] text-white"
                                : "border-[#717F64] text-[#717F64]"
                            }`}
                    >
                        {idx + 1}
                    </button>
                ))}
            </div>



            <h3 className="text-lg font-semibold mb-2 text-black">
                {quiz[currentQuestionIndex].question_text}
            </h3>

            <p className="text-sm text-gray-600 mb-4">
                {
                    quiz[currentQuestionIndex].question_type === "multiple_choice"
                        ? "Choose all correct answers:"
                        : "Wirte the correct answer below:"
                }
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {quiz[currentQuestionIndex].options.map((opt: Option, i: number) => (
                    quiz[currentQuestionIndex].question_type === "multiple_choice" ? (
                        <label key={i} className="flex items-center gap-2 p-4 border rounded-md cursor-pointer hover:bg-gray-50">
                            <input
                                type="radio"
                                name={`question-${quiz[currentQuestionIndex].id}`}
                                checked={userAnswers[quiz[currentQuestionIndex].id] === opt.option_text}
                                onChange={() => handleCheckboxChange(quiz[currentQuestionIndex].id, opt.option_text)}
                            />
                            <span className="text-black">{opt.option_text}</span>
                        </label>
                    ) : (
                        <label key={i} className="flex items-center h-12 border rounded-md cursor-pointer hover:bg-gray-50">
                            <input
                                type="text"
                                value={userAnswers[quiz[currentQuestionIndex].id] || ""}
                                onChange={(e) => handleTextChange(quiz[currentQuestionIndex].id, e.target.value)}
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
} import { QuizWithOptions } from "@/types/QuizWOptions"
import { Loader2Icon } from "lucide-react"
import { Button } from "../ui/button"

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
}: {
    timeLeft: number,
    currentQuestionIndex: number,
    setCurrentQuestionIndex: (index: number) => void,
    quiz: QuizWithOptions[],
    userAnswers: { [questionId: number]: string | string[] },
    handleCheckboxChange: (questionId: number, option_text: string) => void,
    handleTextChange: (questionId: number, value: string) => void,
    nextQuestion: () => void,
    isSubmitting: boolean,
}) {
    return (
        <>
            <div className="mb-6 text-gray-600 text-sm flex justify-between items-center">
                <div>Questions No: <b>{currentQuestionIndex + 1}/{quiz.length}</b></div>
                <div>Time remaining: <b>{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</b></div>
            </div>

            <div className="flex flex-wrap gap-1 mb-6">
                {quiz.map((_, idx) => (
                    <button
                        key={idx}
                        onClick={() => setCurrentQuestionIndex(idx)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center border text-sm font-medium
        ${idx === currentQuestionIndex
                                ? "bg-[#717F64] text-white"
                                : "border-[#717F64] text-[#717F64]"
                            }`}
                    >
                        {idx + 1}
                    </button>
                ))}
            </div>



            <h3 className="text-lg font-semibold mb-2 text-black">
                {quiz[currentQuestionIndex].question_text}
            </h3>

            <p className="text-sm text-gray-600 mb-4">
                {
                    quiz[currentQuestionIndex].question_type === "multiple_choice"
                        ? "Choose all correct answers:"
                        : "Wirte the correct answer below:"
                }
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {quiz[currentQuestionIndex].options.map((opt: any, i: number) => (
                    quiz[currentQuestionIndex].question_type === "multiple_choice" ? (
                        <label key={i} className="flex items-center gap-2 p-4 border rounded-md cursor-pointer hover:bg-gray-50">
                            <input
                                type="radio"
                                name={`question-${quiz[currentQuestionIndex].id}`}
                                checked={userAnswers[quiz[currentQuestionIndex].id] === opt.option_text}
                                onChange={() => handleCheckboxChange(quiz[currentQuestionIndex].id, opt.option_text)}
                            />
                            <span className="text-black">{opt.option_text}</span>
                        </label>
                    ) : (
                        <label key={i} className="flex items-center h-12 border rounded-md cursor-pointer hover:bg-gray-50">
                            <input
                                type="text"
                                value={userAnswers[quiz[currentQuestionIndex].id] || ""}
                                onChange={(e) => handleTextChange(quiz[currentQuestionIndex].id, e.target.value)}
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