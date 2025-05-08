"use client";

import Image from "next/image";
import Link from "next/link";
import { YouTubeVideo } from "@/lib/youtube";
import { useState } from "react";

// YouTube 비디오 ID 추출 함수
function getYouTubeVideoId(url: string): string | null {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

interface VideoSectionProps {
  // 단일 비디오 모드에서 사용할 props
  title?: string;
  description?: string;
  thumbnailSrc?: string;
  videoUrl?: string;
  reversed?: boolean;
  publishedAt?: string;

  // 다중 비디오 모드에서 사용할 props
  videos?: YouTubeVideo[];
  isMultipleVideos?: boolean;
}

export default function VideoSection({
  title,
  description,
  thumbnailSrc,
  videoUrl,
  reversed = false,
  publishedAt,
  videos = [],
  isMultipleVideos = false,
}: VideoSectionProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoId = videoUrl ? getYouTubeVideoId(videoUrl) : null;

  // 날짜 형식 변환
  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // 태그 생성 (동영상 제목에서 키워드 추출)
  const generateTags = (title: string = "") => {
    const commonKeywords = [
      "Interpreter",
      "Translation",
      "Languages",
      "Mason",
      "English",
      "Korean",
    ];
    const tags: string[] = [];

    commonKeywords.forEach((keyword) => {
      if (
        title.toLowerCase().includes(keyword.toLowerCase()) &&
        !tags.includes(keyword)
      ) {
        tags.push(keyword);
      }
    });

    // 최소 2개 태그 보장
    if (tags.length < 2) {
      if (!tags.includes("Interpreter")) tags.push("Interpreter");
      if (!tags.includes("Languages")) tags.push("Languages");
    }

    return tags.slice(0, 3); // 최대 3개 태그
  };

  // 여러 비디오 모드
  if (isMultipleVideos && videos.length > 0) {
    return (
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      </div>
    );
  }

  // 단일 비디오 모드 (임베드 재생)
  const tags = generateTags(title);
  const formattedDate = publishedAt ? formatDate(publishedAt) : "";

  return (
    <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
      <div
        className={`flex flex-col gap-6 ${
          reversed ? "md:order-2" : "md:order-1"
        } order-2`}
      >
        <h2 className="text-3xl md:text-4xl font-semibold text-[#171740]">
          {title}
        </h2>

        {/* 태그 영역 */}
        <div className="flex flex-wrap gap-2">
          {tags.map((tag, index) => (
            <span
              key={index}
              className="inline-flex px-3 py-1 bg-[#f0f0fa] text-[#4b4b7f] rounded-full text-sm font-medium"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* 업로드 날짜와 CTA 버튼 */}
        <div className="flex items-center justify-between mt-2">
          {formattedDate && (
            <span className="text-sm text-gray-500">
              Uploaded on {formattedDate}
            </span>
          )}
          {!isPlaying && videoUrl && (
            <button
              onClick={() => setIsPlaying(true)}
              className="inline-flex items-center gap-2 bg-[#717F64] text-white rounded-lg px-6 py-3 font-semibold hover:bg-[#5F6A52] transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                  clipRule="evenodd"
                />
              </svg>
              Watch Now
            </button>
          )}
        </div>
      </div>
      <div
        className={`rounded-2xl overflow-hidden bg-gradient-to-br from-[#f6f5fc] to-[#e6e5f6] h-[393px] relative ${
          reversed ? "md:order-1" : "md:order-2"
        } order-1`}
      >
        {videoId && isPlaying ? (
          <iframe
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
            title={title || "YouTube video player"}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0"
          ></iframe>
        ) : (
          <>
            {/* 비디오 썸네일 */}
            <Image
              src={thumbnailSrc || ""}
              alt={title || ""}
              fill
              className="object-cover"
              unoptimized={thumbnailSrc?.includes("ytimg.com")}
            />

            {/* 플레이 버튼 */}
            {videoUrl && (
              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  onClick={() => setIsPlaying(true)}
                  className="w-20 h-20 bg-[#717F64] bg-opacity-80 rounded-full flex items-center justify-center hover:bg-opacity-100 transition-all transform hover:scale-110"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="white"
                    className="w-10 h-10"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// VideoCard 컴포넌트도 인라인 재생 기능 추가
function VideoCard({ video }: { video: YouTubeVideo }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoId = getYouTubeVideoId(video.videoUrl);

  // 날짜 형식 변환
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // 태그 생성 (동영상 제목에서 키워드 추출)
  const generateTags = (title: string) => {
    const commonKeywords = [
      "Interpreter",
      "Translation",
      "Languages",
      "Mason",
      "English",
      "Korean",
    ];
    const tags: string[] = [];

    commonKeywords.forEach((keyword) => {
      if (
        title.toLowerCase().includes(keyword.toLowerCase()) &&
        !tags.includes(keyword)
      ) {
        tags.push(keyword);
      }
    });

    // 최소 1개 태그 보장
    if (tags.length === 0) {
      tags.push("Interpreter");
    }

    return tags.slice(0, 2); // 최대 2개 태그
  };

  const tags = generateTags(video.title);

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="relative h-[198px]">
        {videoId && isPlaying ? (
          <iframe
            width="100%"
            height="100%"
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
            title={video.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0"
          ></iframe>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#f6f5fc] to-[#e6e5f6]">
            {video.thumbnailUrl ? (
              <Image
                src={video.thumbnailUrl}
                alt={video.title}
                fill
                className="object-cover rounded-t-2xl"
                unoptimized={true}
              />
            ) : (
              <Image
                src="/images/other/imsi.png"
                alt={video.title}
                fill
                className="object-cover rounded-t-2xl"
              />
            )}
            {/* 플레이 버튼 */}
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                onClick={() => setIsPlaying(true)}
                className="w-14 h-14 bg-[#717F64] bg-opacity-80 rounded-full flex items-center justify-center hover:bg-opacity-100 transition-all transform hover:scale-110"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="white"
                  className="w-8 h-8"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-xl font-semibold text-[#171740] mb-2 line-clamp-2">
          {video.title}
        </h3>

        {/* 태그 추가 */}
        <div className="flex flex-wrap gap-1 mb-3">
          {tags.map((tag, index) => (
            <span
              key={index}
              className="inline-flex px-2 py-0.5 bg-[#f0f0fa] text-[#4b4b7f] rounded-full text-xs font-medium"
            >
              #{tag}
            </span>
          ))}
        </div>

        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-500">
            {video.publishedAt ? formatDate(video.publishedAt) : "No date"}
          </span>
          {!isPlaying && (
            <button
              onClick={() => setIsPlaying(true)}
              className="inline-flex items-center gap-1 bg-[#717F64] text-white rounded-lg px-3 py-1.5 text-sm font-semibold hover:bg-[#5F6A52] transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                  clipRule="evenodd"
                />
              </svg>
              Play
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
