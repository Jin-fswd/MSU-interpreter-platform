"use client";

import { useEffect } from "react";
import HeroSection from "@/components/sections/HeroSection";
import CardSection from "@/components/sections/CardSection";
import QuoteSection from "@/components/sections/QuoteSection";
import VideoSectionWrapper from "@/components/sections/VideoSectionWrapper";
import FeatureSection from "@/components/sections/FeatureSection";
import Link from "next/link";
import AOS from "aos";
import Image from "next/image";

// 카드 데이터
const cardData = [
  {
    id: 1,
    title: "Simultaneous Interpretation",
    description:
      "Master the art of real-time interpretation with our comprehensive simultaneous interpretation course.",
    buttonText: "Enroll Now",
    imageSrc: "/images/other/imsi.png",
    isNew: true,
  },
  {
    id: 2,
    title: "Consecutive Interpretation",
    description:
      "Develop essential note-taking techniques and memory skills for consecutive interpretation scenarios.",
    buttonText: "Learn More",
    imageSrc: "/images/other/imsi.png",
    isNew: false,
  },
  {
    id: 3,
    title: "Business Interpretation",
    description:
      "Specialize in business contexts with vocabulary and protocol training for corporate environments.",
    buttonText: "View Course",
    imageSrc: "/images/other/imsi.png",
    isNew: true,
  },
  {
    id: 4,
    title: "Legal Interpretation",
    description:
      "Learn specialized terminology and procedures for legal interpretation in courtrooms and depositions.",
    buttonText: "Explore",
    imageSrc: "/images/other/imsi.png",
    isNew: false,
  },
  {
    id: 5,
    title: "Medical Interpretation",
    description:
      "Gain the skills to interpret in healthcare settings with medical terminology and ethics training.",
    buttonText: "Join Course",
    imageSrc: "/images/other/imsi.png",
    isNew: true,
  },
  {
    id: 6,
    title: "Conference Interpretation",
    description:
      "Prepare for high-level international conferences with this advanced interpretation course.",
    buttonText: "Register",
    imageSrc: "/images/other/imsi.png",
    isNew: false,
  },
  {
    id: 7,
    title: "Diplomatic Interpretation",
    description:
      "Develop the nuanced skills required for diplomatic contexts and international relations.",
    buttonText: "Details",
    imageSrc: "/images/other/imsi.png",
    isNew: false,
  },
  {
    id: 8,
    title: "Community Interpretation",
    description:
      "Learn to bridge communication gaps in social services, education, and community settings.",
    buttonText: "Sign Up",
    imageSrc: "/images/other/imsi.png",
    isNew: true,
  },
  {
    id: 9,
    title: "Remote Interpretation",
    description:
      "Master virtual interpretation platforms and techniques for the growing field of remote work.",
    buttonText: "Get Started",
    imageSrc: "/images/other/imsi.png",
    isNew: false,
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
  useEffect(() => {
    AOS.refresh();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* 히어로 섹션 */}
      <div data-aos="fade-up" data-aos-duration="800" className="bg-white">
        <HeroSection
          title="BECOME AN INTERPRETER WITH UTIP"
          description="Elevate your language skills to professional standards with our specialized interpreter training. Start your journey to becoming a certified interpreter today."
          primaryBtnText="What's UTIP?"
          secondaryBtnText="Explore Courses"
          videoUrl="https://www.youtube.com/watch?v=KE6sx-iILjo&amp;ab_channel=Mason%2CtheInterpreter%ED%86%B5%EC%97%AD%EC%82%AC%EB%A9%94%EC%9D%B4%EC%8A%A8"
        />
      </div>

      {/* 카드 섹션 */}
      <div
        data-aos="fade-up"
        data-aos-duration="800"
        data-aos-delay="100"
        className="bg-white"
      >
        <CardSection cards={cardData} />
      </div>

      {/* 인용구 섹션 */}
      <div
        data-aos="fade-up"
        data-aos-duration="800"
        data-aos-delay="100"
        className="bg-white"
      >
        <QuoteSection
          quoteText="Lorem ipsum dolor sit amet, consectetur adipiscing elit."
          authorName="Jennifer Rowlands"
          authorTitle="Chief Design Office, uxtoast"
          authorImageSrc="/images/other/imsi.png"
        />
      </div>

      {/* Mason the Interpreter Videos Section Header */}
      <div
        data-aos="fade-up"
        data-aos-duration="800"
        data-aos-delay="100"
        className="bg-white"
      >
        <section className="w-full py-8 bg-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-semibold text-[#171740] mb-3">
              Mason the Interpreter Latest Videos
            </h2>
            <p className="text-lg text-[#242464] mb-4">
              Check out the latest videos from Mason the Interpreter channel
            </p>
            <Link
              href="https://www.youtube.com/@masontheinterpreter"
              passHref
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center bg-[#717F64] text-white rounded-lg px-6 py-3 font-semibold hover:bg-[#5F6A52] transition-colors mb-8"
            >
              <Image
                src="/icons/yt_logo_rgb_light.png"
                alt="YouTube"
                width={24}
                height={24}
                className="mr-2"
              />
              Visit YouTube Channel
            </Link>
          </div>
        </section>
      </div>

      {/* YouTube API에서 가져온 최신 비디오를 번갈아가면서 표시 */}
      <div
        data-aos="fade-up"
        data-aos-duration="800"
        data-aos-delay="100"
        className="bg-white"
      >
        <VideoSectionWrapper
          isYoutubeSection={true}
          useAlternatingLayout={true}
          maxVideos={3}
        />
      </div>

      {/* 기능 섹션 */}
      <div
        data-aos="fade-up"
        data-aos-duration="800"
        data-aos-delay="100"
        className="bg-white"
      >
        <FeatureSection features={featureData} />
      </div>
    </div>
  );
}
