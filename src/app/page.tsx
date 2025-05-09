import { useEffect, useState } from "react";
import HeroSection from "@/components/sections/HeroSection";
import CardSection from "@/components/sections/CardSection";
import QuoteSection from "@/components/sections/QuoteSection";
import VideoSectionWrapper from "@/components/sections/VideoSectionWrapper";
import FeatureSection from "@/components/sections/FeatureSection";

// 카드 데이터
const cardData = [
  {
    id: 1,
    title: "Lorem ipsum",
    description:
      "Nam in velit malesuada, porta erat a, vestibulum orci. In ac nibh malesuada, volutpat metus ac, laoreet erat.",
    buttonText: "Button",
    imageSrc: "/images/other/imsi.png",
    isNew: true,
  },
  {
    id: 2,
    title: "Lorem ipsum",
    description:
      "Nam in velit malesuada, porta erat a, vestibulum orci. In ac nibh malesuada, volutpat metus ac, laoreet erat.",
    buttonText: "Button",
    imageSrc: "/images/other/imsi.png",
    isNew: true,
  },
  {
    id: 3,
    title: "Lorem ipsum",
    description:
      "Nam in velit malesuada, porta erat a, vestibulum orci. In ac nibh malesuada, volutpat metus ac, laoreet erat.",
    buttonText: "Button",
    imageSrc: "/images/other/imsi.png",
    isNew: true,
  },
];

// 기능 카드 데이터
const featureData = [
  {
    id: 1,
    title: "Lorem ipsum",
    description:
      "Nam in velit malesuada, porta erat a, vestibulum orci. In ac nibh malesuada, volutpat metus ac, laoreet erat.",
  },
  {
    id: 2,
    title: "Lorem ipsum",
    description:
      "Nam in velit malesuada, porta erat a, vestibulum orci. In ac nibh malesuada, volutpat metus ac, laoreet erat.",
  },
  {
    id: 3,
    title: "Lorem ipsum",
    description:
      "Nam in velit malesuada, porta erat a, vestibulum orci. In ac nibh malesuada, volutpat metus ac, laoreet erat.",
  },
  {
    id: 4,
    title: "Lorem ipsum",
    description:
      "Nam in velit malesuada, porta erat a, vestibulum orci. In ac nibh malesuada, volutpat metus ac, laoreet erat.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* 히어로 섹션 */}
      <HeroSection
        title="BECOME AN INTERPRETER WITH UTIP"
        description="Elevate your language skills to professional standards with our specialized interpreter training. Start your journey to becoming a certified interpreter today."
        primaryBtnText="What's UTIP?"
        secondaryBtnText="Explore Courses"
        imageSrc="/images/other/imsi.png"
      />

      {/* 카드 섹션 */}
      <CardSection cards={cardData} />

      {/* 인용구 섹션 */}
      <QuoteSection
        quoteText="Lorem ipsum dolor sit amet, consectetur adipiscing elit."
        authorName="Jennifer Rowlands"
        authorTitle="Chief Design Office, uxtoast"
        authorImageSrc="/images/other/imsi.png"
      />

      {/* Mason the Interpreter Videos Section Header */}
      <section className="w-full py-8 bg-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-semibold text-[#171740] mb-3">
            Mason the Interpreter Latest Videos
          </h2>
          <p className="text-lg text-[#242464] mb-4">
            Check out the latest videos from Mason the Interpreter channel
          </p>
          <a
            href="https://www.youtube.com/@masontheinterpreter"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center bg-[#717F64] text-white rounded-lg px-6 py-3 font-semibold hover:bg-[#5F6A52] transition-colors mb-8"
          >
            <img
              src="/icons/yt_logo_rgb_light.png"
              alt="YouTube"
              className="w-6 h-auto mr-2"
            />
            Visit YouTube Channel
          </a>
        </div>
      </section>

      {/* YouTube API에서 가져온 최신 비디오를 번갈아가면서 표시 */}
      <VideoSectionWrapper
        isYoutubeSection={true}
        useAlternatingLayout={true}
        maxVideos={3}
      />

      {/* 기능 섹션 */}
      <FeatureSection features={featureData} />
    </div>
  );
}
