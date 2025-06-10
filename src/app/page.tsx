"use client";

import { useEffect, useState } from "react";
import HeroSection from "@/components/sections/HeroSection";
import CardSection from "@/components/sections/CardSection";
import CardSectionSkeleton from "@/components/sections/CardSectionSkeleton";
import QuoteSection from "@/components/sections/QuoteSection";
import VideoSectionWrapper from "@/components/sections/VideoSectionWrapper";
import FeatureSection from "@/components/sections/FeatureSection";
import Link from "next/link";
import AOS from "aos";
import Image from "next/image";
import { getAllCourses, getAllCoursesWithPurchaseStatus } from "@/db/queries/courses";
import { Course } from "@/db/schema";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";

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
  const { isAuthenticated, isLoading, user } = useKindeBrowserClient();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState("");

  useEffect(() => {
    AOS.refresh();

    const initializeCourses = async () => {
      if (isLoading) return;

      try {
        if (isAuthenticated && user?.email) {
          const [courses, roleRes] = await Promise.all([
            getAllCoursesWithPurchaseStatus(user.email),
            fetch(`/api/user-role?email=${encodeURIComponent(user.email)}`).then(res => res.json())
          ]);
          setCourses(courses);
          setUserRole(roleRes.role);
        } else {
          const courses = await getAllCourses();
          setCourses(courses);
        }
      } catch (error) {
        console.error("Error loading courses: ", error);
      } finally {
        setLoading(false);
      }
    };

    initializeCourses();
  }, [isLoading, isAuthenticated, user?.email]);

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
        {loading ? (
          <CardSectionSkeleton />
        ) : (
          <CardSection cards={courses} userRole={userRole} />
        )}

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
                src="/icons/YouTube_Logo.png"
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
