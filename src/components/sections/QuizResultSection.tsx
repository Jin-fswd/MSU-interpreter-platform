"use client";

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

interface QuizResultSectionProps {
  result: QuizResult;
  totalQuiz: number;
  courseName?: string;
  chapterName?: string;
  onRetakeQuiz?: () => void;
}

export default function QuizResultSection({
  result,
  totalQuiz,
  courseName = "Unknown Course",
  chapterName = "Unknown Chapter",
  onRetakeQuiz,
}: QuizResultSectionProps) {
  const handlePrint = () => {
    const printContent = document.getElementById("quiz-result-content");
    if (printContent) {
      const printWindow = window.open("", "_blank");
      printWindow?.document.write(`
                <html>
                    <head>
                        <title>Quiz Result - ${courseName}</title>
                        <style>
                            body { font-family: Arial, sans-serif; margin: 20px; }
                            .header { border-bottom: 2px solid #ccc; padding-bottom: 10px; margin-bottom: 20px; }
                            .score { font-size: 24px; font-weight: bold; text-align: center; margin: 20px 0; }
                            .status { text-align: center; margin: 10px 0; }
                            .passed { color: #059669; }
                            .failed { color: #dc2626; }
                            .question { margin-bottom: 15px; padding: 10px; border: 1px solid #ddd; border-radius: 5px; }
                            .correct { background-color: #f0fdf4; border-color: #10b981; }
                            .incorrect { background-color: #fef2f2; border-color: #ef4444; }
                            .question-text { font-weight: bold; margin-bottom: 5px; }
                            .answer { margin: 5px 0; }
                            @media print { body { margin: 0; } }
                        </style>
                    </head>
                    <body>
                        <div class="header">
                            <h1>${courseName} - ${chapterName}</h1>
                            <p>Quiz Result Report</p>
                        </div>
                        <div class="score">Score: ${
                          result.score
                        }/${totalQuiz}</div>
                        <div class="status ${
                          result.passed === 1 ? "passed" : "failed"
                        }">
                            Status: ${result.passed === 1 ? "PASSED" : "FAILED"}
                        </div>
                        <div style="margin-top: 20px;">
                            ${result.details
                              .map(
                                (detail, i) => `
                                <div class="question ${
                                  detail.is_correct ? "correct" : "incorrect"
                                }">
                                    <div class="question-text">Q${i + 1}. ${
                                  detail.question
                                }</div>
                                    <div class="answer"><strong>Your Answer:</strong> ${
                                      detail.user_answer
                                    }</div>
                                    ${
                                      !detail.is_correct
                                        ? `<div class="answer"><strong>Correct Answer:</strong> ${detail.correct_answers.join(
                                            ", "
                                          )}</div>`
                                        : ""
                                    }
                                    <div class="answer"><strong>Status:</strong> ${
                                      detail.is_correct
                                        ? "Correct ✓"
                                        : "Incorrect ✗"
                                    }</div>
                                </div>
                            `
                              )
                              .join("")}
                        </div>
                    </body>
                </html>
            `);
      printWindow?.document.close();
      printWindow?.print();
    }
  };

  const handleSave = () => {
    const resultData = {
      course: courseName,
      chapter: chapterName,
      score: result.score,
      total: totalQuiz,
      passed: result.passed === 1,
      completedAt: new Date().toISOString(),
      details: result.details,
    };

    const dataStr = JSON.stringify(resultData, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `quiz-result-${courseName}-${
      new Date().toISOString().split("T")[0]
    }.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="text-black">
      <div className="flex justify-center items-center gap-4 mb-4">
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

      {/* Action Buttons */}
      <div className="flex justify-center gap-3 mb-6">
        {result.passed === 0 && onRetakeQuiz && (
          <button
            onClick={onRetakeQuiz}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Retake Quiz
          </button>
        )}
        <button
          onClick={handlePrint}
          className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors flex items-center gap-2"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
            />
          </svg>
          Print Result
        </button>
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors flex items-center gap-2"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          Save Result
        </button>
      </div>

      <div className="space-y-3" id="quiz-result-content">
        {result.details.map((detail, i) => {
          const isCorrect = detail.is_correct;
          return (
            <div
              key={i}
              className={`px-3 py-3 rounded-sm border flex flex-col gap-1 ${
                isCorrect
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
                  <strong>Correct Answer:</strong>{" "}
                  {detail.correct_answers.join(", ")}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
//이건미친짓이야 빨리 나좀 내보내줘