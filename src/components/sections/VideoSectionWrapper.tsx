"use client";

import { useState, useEffect } from "react";
import VideoSection from "@/components/ui/VideoSection";
import { YouTubeVideo } from "@/lib/youtube";
import { fetchYoutubeVideos } from "@/app/actions";
import Link from "next/link";

interface VideoSectionWrapperProps {
  // 단일 비디오 모드 props
  title?: string;
  description?: string;
  thumbnailSrc?: string;
  videoUrl?: string;
  reversed?: boolean;

  // 다중 비디오 모드 props
  isYoutubeSection?: boolean;
  youtubeTitle?: string;
  youtubeSubtitle?: string;
  maxVideos?: number;

  // 번갈아가는 레이아웃 사용 여부
  useAlternatingLayout?: boolean;
}

export default function VideoSectionWrapper({
  // 단일 비디오 모드 props
  title,
  description,
  thumbnailSrc,
  videoUrl,
  reversed,

  // 다중 비디오 모드 props
  isYoutubeSection = false,
  youtubeTitle = "Latest YouTube Videos",
  youtubeSubtitle = "Check out the most recent videos from the channel",
  maxVideos = 3,

  // 번갈아가는 레이아웃 사용 여부
  useAlternatingLayout = false,
}: VideoSectionWrapperProps) {
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [isLoading, setIsLoading] = useState(isYoutubeSection);

  // 유튜브 비디오를 가져오는 효과
  useEffect(() => {
    if (isYoutubeSection) {
      const loadVideos = async () => {
        try {
          const fetchedVideos = await fetchYoutubeVideos(maxVideos);
          setVideos(fetchedVideos);
        } catch (error) {
          console.error("비디오를 가져오는 중 오류 발생:", error);
        } finally {
          setIsLoading(false);
        }
      };

      loadVideos();
    }
  }, [isYoutubeSection, maxVideos]);

  // 번갈아가는 레이아웃 모드 (YouTube API에서 가져온 실제 비디오)
  if (isYoutubeSection && useAlternatingLayout && videos.length > 0) {
    return (
      <>
        {videos.map((video, index) => (
          <section
            key={video.id}
            className={`w-full py-16 ${
              index % 2 === 0 ? "bg-white" : "bg-[#FAFAFF]"
            }`}
          >
            <VideoSection
              title={video.title}
              description=""
              thumbnailSrc={video.thumbnailUrl}
              videoUrl={video.videoUrl}
              reversed={index % 2 !== 0}
              publishedAt={video.publishedAt}
            />
          </section>
        ))}
      </>
    );
  }

  // 유튜브 그리드 섹션 모드 (기존 기능)
  if (isYoutubeSection) {
    return (
      <section className="w-full py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-semibold text-[#171740] mb-3">
              {youtubeTitle}
            </h2>
            {youtubeSubtitle && (
              <p className="text-lg text-[#242464]">{youtubeSubtitle}</p>
            )}
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#717F64]"></div>
            </div>
          ) : (
            <VideoSection videos={videos} isMultipleVideos={true} />
          )}

          <div className="text-center mt-10">
            <Link
              href="https://www.youtube.com/@masontheinterpreter"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex bg-[#717F64] text-white rounded-lg px-6 py-3 font-semibold hover:bg-[#5F6A52] transition-colors"
            >
              visit youtube channel
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // 단일 비디오 모드 (기존 기능)
  return (
    <section className="w-full py-16 bg-white">
      <VideoSection
        title={title}
        description={description}
        thumbnailSrc={thumbnailSrc}
        videoUrl={videoUrl}
        reversed={reversed}
      />
    </section>
  );
}
