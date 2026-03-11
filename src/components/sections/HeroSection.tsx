"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";

interface HeroSectionProps {
  title: string;
  description: string;
  primaryBtnText: string;
  secondaryBtnText: string;
  secondaryBtnHref?: string;
  imageSrc?: string;
  videoUrl?: string;
}

// YouTube 비디오 ID 추출 함수
function getYouTubeVideoId(url: string): string | null {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

export default function HeroSection({
  title,
  description,
  primaryBtnText,
  secondaryBtnText,
  secondaryBtnHref = "/courses",
  imageSrc = "",
  videoUrl = "",
}: HeroSectionProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoId = videoUrl ? getYouTubeVideoId(videoUrl) : null;

  return (
    <section className="w-full py-16 bg-[#FAFAFF]">
      <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
        <div className="flex flex-col gap-6">
          <h1 className="text-4xl md:text-6xl font-semibold text-[#171740] leading-tight">
            {title}
          </h1>
          <p className="text-xl md:text-2xl text-[#242464]">{description}</p>
          <div className="flex flex-wrap gap-4 mt-4">
            <Link
              href="/about-us"
              className="bg-[#717F64] text-white rounded-lg px-6 py-3 font-semibold hover:bg-[#5F6A52] transition-colors"
            >
              {primaryBtnText}
            </Link>
            <Link
              href={secondaryBtnHref}
              className="bg-[#FAFAFF] text-[#171740] rounded-lg border border-gray-200 px-6 py-3 font-semibold hover:bg-gray-100 transition-colors"
            >
              {secondaryBtnText}
            </Link>
          </div>
        </div>
        <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#f6f5fc] to-[#e6e5f6] h-[393px] relative">
          {videoId && isPlaying ? (
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0"
            ></iframe>
          ) : (
            <>
              {imageSrc ? (
                <Image
                  src={imageSrc}
                  alt="Hero image"
                  fill
                  className="object-cover"
                />
              ) : (
                videoId && (
                  <>
                    <Image
                      src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                      alt="Video thumbnail"
                      fill
                      className="object-cover"
                      unoptimized
                    />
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
                  </>
                )
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
