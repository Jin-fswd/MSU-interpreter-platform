"use client";

import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { useEffect, useState } from "react";
import Link from "next/link";
import CourseCard from "../../components/ui/CourseCard";
import CertificateCard from "../../components/ui/CertificateCard";
import Image from "next/image";
import UserInfoSkeleton from "../../components/ui/UserInfoSkeleton";
import CoursesSkeleton from "../../components/ui/CoursesSkeleton";
import type { Course } from "@/db/schema";
import { getAllCourses } from "@/db/queries/courses";

const LANGUAGE_OPTIONS = [
  "Afrikaans",
  "Amharic",
  "Arabic",
  "Armenian",
  "Azerbaijani",
  "Belarusian",
  "Bengali",
  "Bulgarian",
  "Burmese",
  "Chinese (Cantonese)",
  "Chinese (Mandarin)",
  "Croatian",
  "Czech",
  "Danish",
  "Dari",
  "Dhivehi",
  "Dutch",
  "Estonian",
  "English",
  "Esperanto",
  "Estonian",
  "Ewe",
  "Filipino",
  "Finnish",
  "French",
  "Fulani",
  "Georgian",
  "German",
  "Greek",
  "Gujarati",
  "Hausa",
  "Hebrew",
  "Hindi",
  "Hungarian",
  "Igbo",
  "Indonesian",
  "Italian",
  "Japanese",
  "Kannada",
  "Kazakh",
  "Khmer",
  "Kikongo",
  "Korean",
  "Kurdish",
  "Kyrgyz",
  "Lao",
  "Latvian",
  "Lingala",
  "Lithuanian",
  "Malay",
  "Malayalam",
  "Mandinka",
  "Marathi",
  "Mongolian",
  "Ndebele",
  "Nepali",
  "Norwegian",
  "Oromo",
  "Pashto",
  "Polish",
  "Portuguese",
  "Punjabi",
  "Romanian",
  "Russian",
  "Serbian",
  "Sesotho",
  "Setswana",
  "Shona",
  "Sinhala",
  "Slovak",
  "Slovenian",
  "Somali",
  "Spanish",
  "Swahili",
  "Swedish",
  "Farsi/Persian",
  "Finnish",
  "French",
  "Fulani",
  "Georgian",
  "German",
  "Greek",
  "Gujarati",
  "Hausa",
  "Hebrew",
  "Hindi",
  "Hungarian",
  "Igbo",
  "Indonesian",
  "Italian",
  "Japanese",
  "Kannada",
  "Kazakh",
  "Khmer",
  "Kikongo",
  "Korean",
  "Kurdish",
  "Kyrgyz",
  "Lao",
  "Latvian",
  "Lingala",
  "Lithuanian",
  "Malay",
  "Malayalam",
  "Mandinka",
  "Marathi",
  "Mongolian",
  "Ndebele",
  "Nepali",
  "Norwegian",
  "Oromo",
  "Pashto",
  "Polish",
  "Portuguese",
  "Punjabi",
  "Romanian",
  "Russian",
  "Serbian",
  "Sesotho",
  "Setswana",
  "Shona",
  "Sinhala",
  "Slovak",
  "Slovenian",
  "Somali",
  "Spanish",
  "Swahili",
  "Swedish",
  "Tagalog",
  "Tajik",
  "Tamil",
  "Telugu",
  "Thai",
  "Tibetan",
  "Tigrinya",
  "Tsonga",
  "Turkish",
  "Turkmen",
  "Ukrainian",
  "Urdu",
  "Uzbek",
  "Venda",
  "Vietnamese",
  "Wolof",
  "Xhosa",
  "Yoruba",
  "Zulu",
  "Other",
];

interface CourseWithStatus extends Course {
  isPurchased?: boolean;
}

interface Certificate {
  id: number;
  CIN: string;
  certificate_url: string;
  issued_date: string;
  certificate_name: string | null;
  courseName: string;
  courseId: number;
  courseImageUrl: string;
}

interface PaymentLog {
  id: number;
  event_id: string | null;
  event_type: string;
  createdAt: string;
  amount: number;
  course_title?: string;
}

interface QuizResult {
  progress_id: number;
  quiz_id: number;
  score: number;
  total_questions: number;
  passed: number;
  completed_at: string;
  quiz_info: {
    quiz_id: number;
    chapter_id: number;
    duration: number;
    chapter_title: string;
    course_title: string;
    course_id: number;
  };
  user_answers: {
    question_id: number;
    user_answer: string;
    is_correct: number;
    question_text: string;
    question_type: string;
    question_order: number;
  }[];
}

interface DashboardUserInfo {
  firstname?: string | null;
  lastname?: string | null;
  languageSpoken?: string | null;
}

export default function DashboardPage() {
  const { isAuthenticated, user } = useKindeBrowserClient();
  const [courses, setCourses] = useState<Course[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showQuizResultModal, setShowQuizResultModal] = useState(false);
  const [paymentLogs, setPaymentLogs] = useState<PaymentLog[]>([]);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [quizResultsLoading, setQuizResultsLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [userInfo, setUserInfo] = useState<DashboardUserInfo | null>(null);
  const [firstNameInput, setFirstNameInput] = useState("");
  const [lastNameInput, setLastNameInput] = useState("");
  const [isSavingName, setIsSavingName] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [certificatesLoading, setCertificatesLoading] = useState(true);

  useEffect(() => {
    if (user?.email) {
      fetch(`/api/user-role?email=${encodeURIComponent(user.email)}`)
        .then((res) => res.json())
        .then((data) => {
          setUserRole(data.role);
        });

      // 유저 정보 조회
      fetch(`/api/user-info?email=${encodeURIComponent(user.email)}`)
        .then((res) => res.json())
        .then((data) => {
          setUserInfo(data);
          setFirstNameInput(data.firstname || "");
          setLastNameInput(data.lastname || "");
          if (!data.languageSpoken) setShowModal(true);
        });
    }
  }, [user?.email]);

  useEffect(() => {
    const fetchCourse = async () => {
      if (userRole === "admin") {
        const courses = await getAllCourses();
        setCourses(courses);
        setIsLoading(false);
      } else if (user?.email) {
        fetch(`/api/my-courses?email=${encodeURIComponent(user.email)}`)
          .then((res) => res.json())
          .then((data) => {
            const purchasedCourses = data.filter(
              (c: CourseWithStatus) => c.isPurchased
            );
            setCourses(purchasedCourses);
            setIsLoading(false);
          });
      }
    };
    fetchCourse();
  }, [userRole]);

  // 수료증 데이터 가져오기
  useEffect(() => {
    const fetchCertificates = async () => {
      if (user?.email) {
        setCertificatesLoading(true);
        try {
          const response = await fetch(
            `/api/my-certificates?email=${encodeURIComponent(user.email)}`
          );
          if (response.ok) {
            const data = await response.json();
            setCertificates(data);
          }
        } catch (error) {
          console.error("Failed to fetch certificates:", error);
        } finally {
          setCertificatesLoading(false);
        }
      }
    };

    fetchCertificates();
  }, [user?.email]);

  const handleLanguageSubmit = async () => {
    if (!selectedLanguage || !user?.email) return;
    await fetch("/api/user-info", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: user.email,
        languageSpoken: selectedLanguage,
      }),
    });
    setShowModal(false);
    setUserInfo((prev) => ({ ...prev, languageSpoken: selectedLanguage }));
  };

  const handleLanguageChange = async (newLanguage: string) => {
    if (!user?.email) return;

    try {
      await fetch("/api/user-info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          languageSpoken: newLanguage,
        }),
      });
      setUserInfo((prev) => ({ ...prev, languageSpoken: newLanguage }));
    } catch (error) {
      console.error("Failed to update language:", error);
    }
  };

  const handleNameSave = async () => {
    if (!user?.email) return;
    setIsSavingName(true);
    try {
      const response = await fetch("/api/user-info", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          firstname: firstNameInput.trim(),
          lastname: lastNameInput.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update name");
      }

      setUserInfo((prev) => ({
        ...prev,
        firstname: firstNameInput.trim() || null,
        lastname: lastNameInput.trim() || null,
      }));
    } catch (error) {
      console.error("Failed to update name:", error);
    } finally {
      setIsSavingName(false);
    }
  };

  const fetchPaymentHistory = async () => {
    if (!user?.email) return;

    setPaymentLoading(true);
    try {
      const response = await fetch(
        `/api/payment-history?email=${encodeURIComponent(user.email)}`
      );
      if (response.ok) {
        const data = await response.json();
        setPaymentLogs(data);
      }
    } catch (error) {
      console.error("Failed to fetch payment history:", error);
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleShowPaymentHistory = () => {
    setShowPaymentModal(true);
    fetchPaymentHistory();
  };

  const fetchQuizResults = async () => {
    if (!user?.email) return;

    setQuizResultsLoading(true);
    try {
      const response = await fetch(
        `/api/my-quiz-results?userEmail=${encodeURIComponent(user.email)}`
      );
      if (response.ok) {
        const data = await response.json();
        setQuizResults(data.quizResults);
      }
    } catch (error) {
      console.error("Failed to fetch quiz results:", error);
    } finally {
      setQuizResultsLoading(false);
    }
  };

  const handleShowQuizResults = () => {
    setShowQuizResultModal(true);
    fetchQuizResults();
  };

  // Gravatar blank/identicon 등 기본 이미지는 이니셜로 대체
  const isBlankPicture = (url?: string | null) => {
    if (!url) return true;
    return url.includes("d=blank") || url.includes("d=identicon");
  };
  const getInitial = () => {
    // user 타입 확장: firstname, username이 있을 수 있음
    type ExtendedUser = typeof user & { firstname?: string; username?: string };
    const extendedUser = user as ExtendedUser;
    return (
      user?.given_name?.[0]?.toUpperCase() ||
      extendedUser.firstname?.[0]?.toUpperCase() ||
      extendedUser.username?.[0]?.toUpperCase() ||
      user?.email?.[0]?.toUpperCase() ||
      "U"
    );
  };

  if (isLoading) {
    return (
      <>
        <div className="max-w-5xl mx-auto p-8">
          <h1 className="text-2xl font-bold mb-6">My Dashboard</h1>
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <UserInfoSkeleton />
            <CoursesSkeleton />
          </div>
        </div>
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="p-8 text-center">
        <p>Login is required.</p>
        <Link href="/" className="text-blue-600 underline">
          Go to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-8 min-h-screen text-black">
      <h1 className="text-2xl font-bold mb-6">My Dashboard</h1>
      {/* 언어 선택 모달 */}
      {showModal && (
        <div className="fixed inset-0 backdrop-blur-sm bg-transparent flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              Which language do you speak besides English?
            </h2>
            <select
              className="w-full border rounded p-2 mb-4"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
            >
              <option value="">Select a language</option>
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
            <button
              className="bg-[#717f64] text-white px-6 py-2 rounded font-semibold w-full mb-2"
              onClick={handleLanguageSubmit}
              disabled={!selectedLanguage}
            >
              Save
            </button>
            <button
              className="bg-gray-200 text-gray-700 px-6 py-2 rounded font-semibold w-full"
              onClick={() => setShowModal(false)}
            >
              Add later
            </button>
          </div>
        </div>
      )}
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* User Info */}
        <div className="md:w-1/3 w-full md:mb-0 mb-8 space-y-4">
          <div className="p-6 bg-white rounded-2xl shadow flex flex-col items-center border border-gray-200 h-fit self-start">
            {/* 프로필 이미지/이니셜 */}
            {!user?.picture || isBlankPicture(user.picture) ? (
              <div className="w-24 h-24 rounded-full mb-4 bg-[#717f64] flex items-center justify-center text-4xl font-bold text-white border-4 border-blue-200 shadow">
                {getInitial()}
              </div>
            ) : (
              <Image
                src={user.picture}
                alt="Profile"
                width={96}
                height={96}
                className="w-24 h-24 rounded-full mb-4 object-cover border-4 border-blue-200 shadow"
              />
            )}
            <div className="font-semibold text-xl mb-1 text-gray-800">
              My Information
            </div>
            <div className="w-10 h-1 bg-blue-200 rounded mb-4"></div>
            <div className="flex items-center gap-2 mb-2 text-gray-700">
              <svg
                className="w-5 h-5 text-blue-400"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5.121 17.804A13.937 13.937 0 0112 15c2.5 0 4.847.655 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span className="font-medium">
                {[userInfo?.firstname, userInfo?.lastname]
                  .filter(Boolean)
                  .join(" ") ||
                  user?.given_name ||
                  "-"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <svg
                className="w-5 h-5 text-blue-400"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 12H8m8 0a4 4 0 10-8 0 4 4 0 008 0zm-8 0v1a4 4 0 008 0v-1"
                />
              </svg>
              <span className="text-sm">{user?.email}</span>
            </div>

            {/* Language Spoken Dropdown */}
            <div className="mt-4 w-full">
              <div className="mb-4">
                <div className="text-sm font-semibold text-gray-600 mb-2">
                  Name
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="First name"
                    value={firstNameInput}
                    onChange={(e) => setFirstNameInput(e.target.value)}
                    className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="Last name"
                    value={lastNameInput}
                    onChange={(e) => setLastNameInput(e.target.value)}
                    className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleNameSave}
                  disabled={isSavingName}
                  className="mt-2 w-full bg-[#717f64] text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-[#5F6A52] disabled:opacity-60"
                >
                  {isSavingName ? "Saving..." : "Save Name"}
                </button>
              </div>

              <div className="flex items-center gap-2 mb-2">
                <svg
                  className="w-4 h-4 text-blue-400 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
                  />
                </svg>
                <span className="text-sm font-semibold text-gray-600">
                  Language Spoken:
                </span>
              </div>
              <select
                value={userInfo?.languageSpoken || ""}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
              >
                <option value="">Select a language</option>
                {LANGUAGE_OPTIONS.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Payment History Button */}
          <button
            onClick={handleShowPaymentHistory}
            className="w-full bg-[#717f64] text-white px-4 py-2 rounded font-semibold shadow hover:bg-[#5F6A52] transition-colors"
          >
            Payment History
          </button>

          {/* Quiz Results Button */}
          <button
            onClick={handleShowQuizResults}
            className="w-full bg-blue-600 text-white px-4 py-2 rounded font-semibold shadow hover:bg-blue-700 transition-colors"
          >
            Quiz Results
          </button>
        </div>

        {/* Content Area */}
        <div className="md:w-2/3 w-full space-y-8">
          {/* My Courses */}
          <div>
            <div className="font-semibold text-lg mb-2">My Courses</div>
            {courses.length === 0 ? (
              <div className="text-gray-500">No courses registered.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {courses.map((course) => (
                  <CourseCard
                    key={course.id}
                    id={course.id}
                    title={course.title}
                    imageSrc={course.imageUrl}
                    buttonText="Enroll"
                    isPurchased={true}
                    userRole={userRole}
                  />
                ))}
              </div>
            )}
          </div>

          {/* My Certificates */}
          <div>
            <div className="font-semibold text-lg mb-2 flex items-center gap-2">
              <svg
                className="w-5 h-5 text-green-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              My Certificates
            </div>
            {certificatesLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[...Array(2)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-gray-200 rounded-lg h-64 animate-pulse"
                  ></div>
                ))}
              </div>
            ) : certificates.length === 0 ? (
              <div className="text-gray-500 p-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 text-center">
                <svg
                  className="w-12 h-12 text-gray-400 mx-auto mb-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <p>No certificates issued yet.</p>
                <p className="text-sm mt-1">
                  Complete courses to earn certificates.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {certificates.map((certificate) => (
                  <CertificateCard
                    key={certificate.id}
                    CIN={certificate.CIN}
                    certificate_url={certificate.certificate_url}
                    issued_date={certificate.issued_date}
                    certificate_name={certificate.certificate_name}
                    courseName={certificate.courseName}
                    courseImageUrl={certificate.courseImageUrl}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quiz Results Modal */}
      {showQuizResultModal && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-6xl max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Quiz Results</h2>
                <button
                  onClick={() => setShowQuizResultModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh]">
              {quizResultsLoading ? (
                <div className="text-gray-500 text-center py-8">Loading...</div>
              ) : quizResults.length === 0 ? (
                <div className="text-gray-500 text-center py-8">
                  No quiz results found.
                </div>
              ) : (
                <div className="space-y-6">
                  {quizResults.map((result) => (
                    <div
                      key={result.progress_id}
                      className="border border-gray-200 rounded-lg p-6 bg-gray-50"
                    >
                      {/* Quiz Header */}
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-800">
                            {result.quiz_info.course_title} -{" "}
                            {result.quiz_info.chapter_title}
                          </h3>
                          <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                            <span>
                              Score: {result.score}/{result.total_questions}
                            </span>
                            <span
                              className={`px-2 py-1 rounded text-xs font-medium ${
                                result.passed
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {result.passed ? "PASSED" : "FAILED"}
                            </span>
                            <span>
                              {new Date(result.completed_at).toLocaleDateString(
                                "en-US",
                                {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              const printContent = document.getElementById(
                                `quiz-result-${result.progress_id}`
                              );
                              if (printContent) {
                                const printWindow = window.open("", "_blank");
                                printWindow?.document.write(`
                                  <html>
                                    <head>
                                      <title>Quiz Result - ${result.quiz_info.course_title}</title>
                                      <style>
                                        body { font-family: Arial, sans-serif; margin: 20px; }
                                        .header { border-bottom: 2px solid #ccc; padding-bottom: 10px; margin-bottom: 20px; }
                                        .question { margin-bottom: 15px; padding: 10px; border: 1px solid #ddd; border-radius: 5px; }
                                        .correct { background-color: #f0f9ff; border-color: #10b981; }
                                        .incorrect { background-color: #fef2f2; border-color: #ef4444; }
                                        .question-text { font-weight: bold; margin-bottom: 5px; }
                                        .answer { margin: 5px 0; }
                                        .user-answer { color: #374151; }
                                        .correct-answer { color: #059669; }
                                        @media print { body { margin: 0; } }
                                      </style>
                                    </head>
                                    <body>
                                      ${printContent.innerHTML}
                                    </body>
                                  </html>
                                `);
                                printWindow?.document.close();
                                printWindow?.print();
                              }
                            }}
                            className="px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700 transition-colors"
                          >
                            Print
                          </button>
                          <button
                            onClick={() => {
                              const dataStr = JSON.stringify(result, null, 2);
                              const dataBlob = new Blob([dataStr], {
                                type: "application/json",
                              });
                              const url = URL.createObjectURL(dataBlob);
                              const link = document.createElement("a");
                              link.href = url;
                              link.download = `quiz-result-${
                                result.quiz_info.course_title
                              }-${
                                new Date(result.completed_at)
                                  .toISOString()
                                  .split("T")[0]
                              }.json`;
                              link.click();
                              URL.revokeObjectURL(url);
                            }}
                            className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                          >
                            Save
                          </button>
                        </div>
                      </div>

                      {/* Quiz Details (for printing) */}
                      <div
                        id={`quiz-result-${result.progress_id}`}
                        className="space-y-3"
                      >
                        <div className="header">
                          <h1>
                            {result.quiz_info.course_title} -{" "}
                            {result.quiz_info.chapter_title}
                          </h1>
                          <p>
                            Score: {result.score}/{result.total_questions} |
                            Status: {result.passed ? "PASSED" : "FAILED"} |
                            Date:{" "}
                            {new Date(result.completed_at).toLocaleDateString(
                              "en-US"
                            )}
                          </p>
                        </div>

                        {result.user_answers.map((answer, index) => (
                          <div
                            key={answer.question_id}
                            className={`question ${
                              answer.is_correct ? "correct" : "incorrect"
                            }`}
                          >
                            <div className="question-text">
                              Q{index + 1}. {answer.question_text}
                            </div>
                            <div className="answer user-answer">
                              <strong>Your Answer:</strong> {answer.user_answer}
                            </div>
                            {!answer.is_correct && (
                              <div className="answer correct-answer">
                                <strong>Status:</strong> Incorrect
                              </div>
                            )}
                            {answer.is_correct && (
                              <div className="answer correct-answer">
                                <strong>Status:</strong> Correct ✓
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Payment History Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Payment History</h2>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {paymentLoading ? (
                <div className="text-gray-500 text-center py-8">Loading...</div>
              ) : paymentLogs.length === 0 ? (
                <div className="text-gray-500 text-center py-8">
                  No payment history found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full border border-gray-200 rounded-lg bg-white">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="px-4 py-3 text-left font-semibold">
                          Date
                        </th>
                        <th className="px-4 py-3 text-left font-semibold">
                          Course
                        </th>
                        <th className="px-4 py-3 text-left font-semibold">
                          Amount
                        </th>
                        <th className="px-4 py-3 text-left font-semibold">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {paymentLogs.map((log) => (
                        <tr key={log.id} className="border-t hover:bg-gray-50">
                          <td className="px-4 py-3">
                            {new Date(log.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {log.course_title || "Course info not available"}
                          </td>
                          <td className="px-4 py-3 font-semibold">
                            ${log.amount}
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                              {log.event_type === "checkout.session.completed"
                                ? "Payment Completed"
                                : log.event_type}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
