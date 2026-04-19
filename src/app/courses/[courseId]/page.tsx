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
import { Course, Tag } from "@/db/schema";
import { ChapterWithContent } from "@/types/ChapterWContent";
import { FaYoutube } from "react-icons/fa";
import { MdQuiz } from "react-icons/md";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { checkUserBoughtCourse } from "@/db/queries/courses";
import { toast } from "sonner";
import { looksLikeHtml, sanitizeRichTextHtml } from "@/lib/rich-text";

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
    const cartRaw = localStorage.getItem("cart");
    const cartArr: number[] = cartRaw ? JSON.parse(cartRaw) : [];
    const existing = cartArr.includes(id);

    if (existing) {
      toast("Already in the cart.", {
        description: `${title} is already in your cart.`,
      });
      return;
    }

    // Add to cart
    cartArr.push(id);
    localStorage.setItem("cart", JSON.stringify(cartArr));

    // Show success toast with actions
    toast("Added to the cart.", {
      description: `${title} has been added to your cart.`,
      cancel: {
        label: "✕",
        onClick: () => {},
      },
      action: {
        label: "Go to Cart",
        onClick: () => {
          window.location.href = "/cart";
        },
      },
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
  const expandedDescriptionIsHtml = looksLikeHtml(currentCourse.description);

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
              {isExpanded ? (
                expandedDescriptionIsHtml ? (
                  <div
                    className="course-description-html max-w-none text-[#65635F]"
                    dangerouslySetInnerHTML={{
                      __html: sanitizeRichTextHtml(currentCourse.description),
                    }}
                  />
                ) : (
                  trnasferToHyperlink(currentCourse.description)
                )
              ) : (
                trnasferToHyperlink(currentCourse.shortDescription)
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
                    You will receive a certificate upon completing all course
                    items in this course.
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
                        src="/other/SAMPLE.png"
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
                // 첫 번째 챕터의 첫 번째 콘텐츠(order 순서대로)로 이동
                if (chaptersWithContent.length > 0) {
                  const firstChapter = chaptersWithContent[0];

                  // 레슨과 퀴즈를 order로 정렬해서 첫 번째 아이템 찾기
                  const sortedItems = [
                    ...(firstChapter.lessons || []).map((item) => ({
                      ...item,
                      type: "lesson" as const,
                    })),
                    ...(firstChapter.quizzes || []).map((item) => ({
                      ...item,
                      type: "quiz" as const,
                    })),
                  ].sort((a, b) => (a.order || 0) - (b.order || 0));

                  if (sortedItems.length > 0) {
                    const firstItem = sortedItems[0];
                    window.location.href = `/courses/${courseId}/learn/${firstChapter.id}?lesson=${firstItem.id}&type=${firstItem.type}`;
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
              <p className="text-gray-500 text-sm"></p>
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
              {/* 레슨과 퀴즈를 order로 정렬해서 통합 렌더링 */}
              {[
                ...(chapter.lessons || []).map((item) => ({
                  ...item,
                  type: "lesson" as const,
                })),
                ...(chapter.quizzes || []).map((item) => ({
                  ...item,
                  type: "quiz" as const,
                })),
              ]
                .sort((a, b) => (a.order || 0) - (b.order || 0))
                .map((item) => (
                  <div
                    key={`${item.type}-${item.id}`}
                    className="p-2 rounded-md border bg-white hover:bg-slate-100"
                  >
                    {hasPurchased || userRole === "admin" ? (
                      <Link
                        href={`/courses/${courseId}/learn/${chapter.id}?lesson=${item.id}&type=${item.type}`}
                        className="flex items-center gap-2"
                      >
                        <span className="text-sm">
                          {item.type === "lesson" ? <FaYoutube /> : <MdQuiz />}
                        </span>
                        <span className="text-sm truncate">
                          {item.type === "lesson"
                            ? item.title
                            : item.title?.trim()
                              ? item.title
                              : "Quiz"}
                        </span>
                      </Link>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-sm">
                          {item.type === "lesson" ? <FaYoutube /> : <MdQuiz />}
                        </span>
                        <span className="text-sm truncate">
                          {item.type === "lesson"
                            ? item.title
                            : item.title?.trim()
                              ? item.title
                              : "Quiz"}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
      <style jsx global>{`
        .course-description-html h1 {
          font-size: 1.5rem;
          font-weight: 700;
          line-height: 1.25;
          margin: 0 0 0.75rem;
          color: #171740;
        }

        .course-description-html h2 {
          font-size: 1.25rem;
          font-weight: 700;
          line-height: 1.35;
          margin: 0 0 0.75rem;
          color: #171740;
        }

        .course-description-html p {
          margin: 0 0 0.85rem;
          color: #65635f;
        }

        .course-description-html ul,
        .course-description-html ol {
          margin: 0 0 0.85rem;
          padding-left: 1.5rem;
          color: #65635f;
        }

        .course-description-html blockquote {
          border-left: 3px solid #d1d5db;
          color: #4b5563;
          margin: 0 0 0.85rem;
          padding-left: 1rem;
        }

        .course-description-html a {
          color: #2563eb;
          text-decoration: underline;
          text-underline-offset: 2px;
        }
      `}</style>
    </div>
  );
}
