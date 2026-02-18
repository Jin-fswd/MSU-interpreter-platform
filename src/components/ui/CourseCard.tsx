"use client";

import Image from "next/image";
import Link from "next/link";
import {
  getChapterByCourseId,
  getLessonByChapterId,
} from "@/db/queries/courses";
import { useEffect, useState } from "react";
import { Chapter, Lesson } from "@/db/schema";

interface CardProps {
  title: string;
  shortDescription: string;
  buttonText: string;
  imageSrc?: string | null;
  id: number;
  price?: number;
  isPurchased?: boolean;
  isNew?: boolean;
  userRole: string;
  handleAddToCart?: (id: number, title: string) => void;
}

function normalizeImageSrc(src?: string | null) {
  const fallback = "/images/placeholders/course.svg";
  const value = (src ?? "").trim();

  if (!value) return fallback;
  if (value.startsWith("blob:")) return fallback; // Next/Image can't render blob URLs safely
  if (value.startsWith("storage.googleapis.com/")) return `https://${value}`;
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("/")) return value;

  return fallback;
}

export default function CourseCard({
  title,
  shortDescription,
  buttonText,
  imageSrc,
  id,
  price,
  isPurchased = false,
  isNew = false,
  userRole,
  handleAddToCart,
}: CardProps) {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const safeImageSrc = normalizeImageSrc(imageSrc);

  useEffect(() => {
    console.log(userRole);
    if (isPurchased) {
      const getChaptersAndLessons = async () => {
        const chapters = await getChapterByCourseId(id);
        setChapters(chapters);

        const allLessons: Lesson[] = [];
        for (const chapter of chapters) {
          const chapterLessons = await getLessonByChapterId(chapter.id);
          allLessons.push(...chapterLessons);
        }

        setLessons(allLessons);
      };

      getChaptersAndLessons();
    }
  }, [isPurchased, id]);

  return (
    <Link href={`/courses/${id}`}>
      <div className="bg-white rounded-2xl overflow-hidden border border-gray-200 transition-transform duration-200 ease-out hover:scale-[1.03] hover:z-10">
        <div className="relative aspect-video">
          <div className="absolute top-2 left-2 z-10 bg-black/60 text-white px-3 py-1 rounded-sm text-xl font-semibold">
            {title}
          </div>
          {isNew && (
            <div className="absolute top-2 left-2 z-10">
              <span className="bg-[#FCAF3B] text-[#171740] text-sm px-3 py-1 rounded-lg">
                NEW
              </span>
            </div>
          )}

          <div className="w-full h-full bg-gradient-to-br from-[#f6f5fc] to-[#e6e5f6] rounded-xl">
            <Image
              src={safeImageSrc}
              alt={title}
              fill
              className="object-cover object-center rounded-xl"
            />
          </div>
        </div>
        <div className="p-3">
          <p
            className="text-[#242464] mb-4 line-clamp-2 min-h-[3rem]"
            style={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              textOverflow: "ellipsis",
              minHeight: "3rem",
              maxHeight: "3rem",
            }}
          >
            {shortDescription}
          </p>

          {(isPurchased || userRole === "admin") && (
            <div className="flex justify-between items-center py-2 border-t text-[#171740]">
              <div className="text-center">
                <p className="text-sm font-semibold">{chapters.length}</p>
                <p className="text-xs text-gray-500">Chapters</p>
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold">
                  {lessons.length === 0 ? "1" : lessons.length}
                </p>
                <p className="text-xs text-gray-500">Lessons</p>
              </div>
              <button className="group flex items-center justify-center w-8 h-8 rounded-full bg-white shadow-md hover:bg-[#717F64]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-[#171740] group-hover:text-white transition-colors"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>
          )}
          <div className="flex items-center gap-12">
            {price !== undefined && !isPurchased && userRole !== "admin" && (
              <>
                <span className="text-lg font-medium text-[#171740]">
                  ${price}
                </span>
                <button
                  onClick={(e) => {
                    if (userRole === "") {
                      e.preventDefault();
                      window.location.href = "/api/auth/login";
                    } else {
                      e.stopPropagation();
                      e.preventDefault();
                      handleAddToCart?.(id, title);
                    }
                  }}
                  className="flex-1 bg-[#717F64] text-white rounded-lg px-6 py-2.5 font-semibold hover:bg-[#5F6A52] transition-colors"
                >
                  {buttonText}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
