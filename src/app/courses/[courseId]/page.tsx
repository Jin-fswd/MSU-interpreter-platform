"use client";

import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { IoCartOutline } from "react-icons/io5";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import {
  getCourseById,
  getTagsByCourseId,
  getChaptersWithContent,
} from "@/db/queries/courses";
import { Course, Tag, Lesson } from "@/db/schema";
import { ChapterWithContent } from "@/types/ChapterWContent";
import { FaYoutube } from "react-icons/fa";
import { MdQuiz } from "react-icons/md";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { checkUserBoughtCourse } from "@/db/queries/courses";
import { toast } from "sonner";

export default function CourseDetailPage() {
  const { isAuthenticated, user } = useKindeBrowserClient();
  const { courseId } = useParams();
  const [course, setCourse] = useState<Course[]>([]);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [chaptersWithContent, setChaptersWithContent] = useState<
    ChapterWithContent[]
  >([]); // 챕터와 레슨/퀴즈
  const [tags, setTags] = useState<Tag[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState("");
  const [showCertificatePreview, setShowCertificatePreview] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const course = await getCourseById(Number(courseId));
      const tags = await getTagsByCourseId(Number(courseId));
      const chapters = await getChaptersWithContent(Number(courseId));
      setChaptersWithContent(chapters);
      setCourse(course);
      setTags(tags);

      if (isAuthenticated && user?.email) {
        const [purchased, roleRes] = await Promise.all([
          checkUserBoughtCourse(Number(courseId), user.email),
          fetch(`/api/user-role?email=${encodeURIComponent(user.email)}`).then(
            (res) => res.json()
          ),
        ]);
        setHasPurchased(purchased);
        setUserRole(roleRes.role);
      }

      setIsLoading(false);
    };
    fetchData();
  }, [courseId, user]);

  const calculateMinsToHour = (duration: number) => {
    const hour = Math.floor(duration / 60);
    const min = duration % 60;

    return `${hour} hours ${min} minutes Duration`;
  };

  const trnasferToHyperlink = (text: string) => {
    const urlRegex = /(\bhttps?:\/\/[^\s]+)/g;
    return text.split(urlRegex).map((part, i) => {
      if (part.match(urlRegex)) {
        return (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline"
          >
            {part}
          </a>
        );
      } else {
        return part;
      }
    });
  };

  const handleAddToCart = (id: number, title: string) => {
    let toastTitle = "";
    let toastDescription = "";

    const cartRaw = localStorage.getItem("cart");
    const cartArr: number[] = cartRaw ? JSON.parse(cartRaw) : [];

    const existing = cartArr.includes(id);

    if (existing) {
      toastTitle = "Already in the cart.";
      toastDescription = `${title} is already in your cart.`;
    } else {
      cartArr.push(id);
      localStorage.setItem("cart", JSON.stringify(cartArr));

      toastTitle = "Added to the cart.";
      toastDescription = `${title} has been added to your cart.`;

      toast(toastTitle, {
        description: toastDescription,
        action: {
          label: "Undo",
          onClick: () => {
            const updatedCart = cartArr.filter((item) => item !== id);
            localStorage.setItem("cart", JSON.stringify(updatedCart));
            toast("Removed from cart", {
              description: `${title} has been removed from your cart.`,
            });
          },
        },
      });
      return;
    }
    toast(toastTitle, {
      description: toastDescription,
    });
  };

  if (isLoading) {
    return (
      <div className="w-full max-w-6xl mx-auto px-4 my-24 text-black space-y-6">
        <div className="flex flex-col md:flex-row gap-8">
          <Skeleton className="w-full md:w-1/2 aspect-[4/3] rounded-xl" />
          <div className="w-full md:w-1/2 space-y-4">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-10 w-full rounded-md" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </div>
        <div className="space-y-4">
          {[...Array(2)].map((_, i) => (
            <div
              key={i}
              className="p-4 rounded-lg border border-gray-200 shadow-sm bg-[#FAFAFA] space-y-3"
            >
              <Skeleton className="h-6 w-1/3" />
              <div className="grid grid-cols-2 gap-3">
                {[...Array(4)].map((_, j) => (
                  <Skeleton key={j} className="h-10 w-full rounded-md" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!course || course.length === 0) return <div>Course not found</div>;

  const currentCourse = course[0];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 my-24 text-black">
      <div className="flex flex-col md:flex-row gap-8 my-3">
        <div className="shrink-0 w-full md:w-1/2">
          <div className="relative aspect-[4/3] bg-gradient-to-br from-[#f6f5fc] to-[#e6e5f6] overflow-hidden rounded-xl">
            <Image
              src={currentCourse.imageUrl}
              alt={currentCourse.title}
              fill
              className="object-contain"
            />
          </div>
        </div>
        <div className="md:w-1/2">
          <div className="mb-3">
            <h2 className="text-2xl mb-2">{currentCourse.title}</h2>
            <p>
              {tags.map((tag, index) => (
                <span key={tag.id}>
                  {tag.tag_name}
                  {index < tags.length - 1 && ", "}
                </span>
              ))}
            </p>
          </div>

          <div className="mb-3">
            <p className="text-[#65635F]">
              {currentCourse.total_enrolled} Total Enrolled •{" "}
              {calculateMinsToHour(currentCourse.duration)}
            </p>
          </div>

          <div className="mb-5 relative">
            <div
              className={`text-[#65635F] whitespace-pre-wrap overflow-y-auto transition-all duration-300 ${
                isExpanded ? "" : "max-h-[200px]"
              }`}
            >
              {trnasferToHyperlink(
                isExpanded
                  ? currentCourse.description
                  : currentCourse.shortDescription
              )}
            </div>

            {!isExpanded && (
              <div className="absolute bottom-6 left-0 w-full h-6 bg-gradient-to-b from-transparent to-white pointer-events-none" />
            )}

            <button
              className="text-sm text-[#717F64] mt-2 underline"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? "Show Less" : "Show More"}
            </button>
          </div>

          <div className="border-b border-b-[#65635F]/40" />

          {/* Certificate Information */}
          {currentCourse.certificate_enabled === 1 && (
            <div className="my-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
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
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-green-800 mb-1">
                    Certificate Available
                  </h4>
                  <p className="text-sm text-green-700">
                    You will receive a certificate upon completing all videos in
                    this course.
                  </p>
                  <button
                    className="mt-2 text-sm text-green-600 hover:text-green-800 underline"
                    onClick={() =>
                      setShowCertificatePreview(!showCertificatePreview)
                    }
                  >
                    {showCertificatePreview ? "Hide" : "View"} Certificate
                    Sample
                  </button>
                </div>
              </div>

              {showCertificatePreview && (
                <div className="mt-4 border-t border-green-200 pt-4">
                  <div className="relative max-w-md mx-auto">
                    <div className="relative">
                      <Image
                        src="/other/certificate.png"
                        alt="Certificate Sample"
                        width={600}
                        height={450}
                        className="w-full h-auto rounded-lg shadow-lg"
                        priority
                        unoptimized
                      />
                      <div className="absolute top-2 right-2">
                        <span className="bg-white bg-opacity-90 px-3 py-1 rounded text-sm font-medium text-gray-700 shadow-md">
                          Sample Certificate
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {hasPurchased || userRole === "admin" ? (
            <Button
              onClick={() => {
                // 첫 번째 챕터의 첫 번째 콘텐츠(레슨 또는 퀴즈)로 이동
                if (chaptersWithContent.length > 0) {
                  const firstChapter = chaptersWithContent[0];

                  // 레슨이 있으면 첫 번째 레슨으로
                  if (firstChapter.lessons && firstChapter.lessons.length > 0) {
                    const firstLesson = firstChapter.lessons[0];
                    window.location.href = `/courses/${courseId}/learn/${firstChapter.id}?lesson=${firstLesson.id}`;
                  }
                  // 레슨이 없고 퀴즈가 있으면 퀴즈로
                  else if (
                    firstChapter.quizzes &&
                    firstChapter.quizzes.length > 0
                  ) {
                    const firstQuiz = firstChapter.quizzes[0];
                    window.location.href = `/courses/${courseId}/learn/${firstChapter.id}?lesson=${firstQuiz.id}`;
                  }
                }
              }}
              className="flex items-center w-full bg-[#717F64] hover:bg-[#5F6A52] my-4"
            >
              START COURSE
            </Button>
          ) : (
            <>
              <p className="text-xl font-semibold my-4">
                ${currentCourse.price}
              </p>
              <Button
                onClick={() => {
                  if (userRole === "") {
                    window.location.href = "/api/auth/login";
                  } else {
                    handleAddToCart(currentCourse.id, currentCourse.title);
                  }
                }}
                className="flex items-center w-full bg-[#717F64] hover:bg-[#5F6A52] my-4"
              >
                <IoCartOutline className="mr-2" />
                ADD TO CART
              </Button>
              <p className="text-gray-500 text-sm">
                Taxes will apply upon checkout
              </p>
            </>
          )}
        </div>
      </div>

      {/* 커리큘럼 */}
      <div className="flex flex-col gap-6 text-black">
        {chaptersWithContent.map((chapter) => (
          <div
            key={chapter.id}
            className="p-4 rounded-lg border border-gray-200 shadow-sm bg-[#FAFAFA]"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">{chapter.title}</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[...(chapter.lessons as Lesson[])].map((lesson) => (
                <div
                  key={lesson.id}
                  className="p-2 rounded-md border bg-white hover:bg-slate-100"
                >
                  {hasPurchased || userRole === "admin" ? (
                    <Link
                      href={`/courses/${courseId}/learn/${chapter.id}?lesson=${lesson.id}`}
                      className="flex items-center gap-2"
                    >
                      <span className="text-sm">
                        <FaYoutube />
                      </span>
                      <span className="text-sm truncate">{lesson.title}</span>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-sm">
                        <FaYoutube />
                      </span>
                      <span className="text-sm truncate">{lesson.title}</span>
                    </div>
                  )}
                </div>
              ))}

              {chapter.quizzes?.length > 0 && (
                <div
                  key={chapter.quizzes[0].id}
                  className="p-2 rounded-md border bg-white hover:bg-slate-100"
                >
                  {hasPurchased || userRole === "admin" ? (
                    <Link
                      href={`/courses/${courseId}/learn/${chapter.id}?lesson=${chapter.quizzes[0].id}`}
                      className="flex items-center gap-2"
                    >
                      <span className="text-sm">
                        <MdQuiz />
                      </span>
                      <span className="text-sm truncate">Quiz</span>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-sm">
                        <MdQuiz />
                      </span>
                      <span className="text-sm truncate">Quiz</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
