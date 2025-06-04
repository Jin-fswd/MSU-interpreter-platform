'use client';

import { CiCircleCheck, CiCircleRemove } from "react-icons/ci";

type QuizResult = {
    score: number;
    passed: number;
    details: {
        question: string;
        user_answer: string;
        correct_answers: string[];
        is_correct: boolean;
    }[];
};

export default function QuizResultSection({ result, totalQuiz }: { result: QuizResult, totalQuiz: number }) {
    return (
        <div className="text-black">
            <div className="flex justify-center items-center gap-4">
                <h2 className="text-3xl font-semibold">
                    {result.score} / {totalQuiz}
                </h2>
                <div>
                    {result.passed === 1 ? (
                        <div className="px-2 rounded-xl bg-green-100 border border-green-400 text-green-600">
                            <p>Passed</p>
                        </div>
                    ) : (
                        <div className="px-2 rounded-xl bg-red-100 border border-red-400 text-red-600">
                            <p>Fail</p>
                        </div>
                    )}
                </div>
            </div>
            <div className="my-4 flex flex-col gap-2">
                {result.details.map((detail, i) => {
                    const isCorrect = detail.is_correct;
                    return (
                        <div
                            key={i}
                            className={`px-3 py-3 rounded-sm border flex flex-col gap-1 ${isCorrect
                                    ? "bg-green-50 border-green-300"
                                    : "bg-red-50 border-red-300"
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <p className="font-semibold">
                                    Q.{i + 1} {detail.question}
                                </p>
                                {isCorrect ? (
                                    <CiCircleCheck className="text-green-600 text-xl" />
                                ) : (
                                    <CiCircleRemove className="text-red-600 text-xl" />
                                )}
                            </div>

                            <p>
                                <strong>Your Answer:</strong> {detail.user_answer}
                            </p>

                            {!isCorrect && (
                                <p>
                                    <strong>Correct Answer:</strong> {detail.correct_answers.join(", ")}
                                </p>
                            )}
                        </div>
                    );
                })}
            </div>

        </div>
    );
}