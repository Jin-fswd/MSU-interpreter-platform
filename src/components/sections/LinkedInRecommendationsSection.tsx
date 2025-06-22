"use client";

import { useLinkedInRecommendations } from "@/hooks/useLinkedInRecommendations";
import LinkedInRecommendationCard from "@/components/ui/LinkedInRecommendationCard";
import Link from "next/link";

export default function LinkedInRecommendationsSection() {
  const { recommendations, loading, error } = useLinkedInRecommendations();

  if (loading) {
    return (
      <section className="w-full py-16 bg-[#FAFAFF]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#171740] mb-4">
              Professional Recommendations
            </h2>
            <p className="text-[#242464] max-w-2xl mx-auto">
              See what industry professionals and clients say about working with
              UTIP&apos;s team.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[...Array(4)].map((_, index) => (
              <div
                key={index}
                className="bg-white rounded-lg p-6 shadow-lg animate-pulse"
              >
                <div className="w-16 h-16 rounded-full bg-gray-300 mx-auto mb-4"></div>
                <div className="h-4 bg-gray-300 rounded mb-2"></div>
                <div className="h-3 bg-gray-300 rounded mb-3"></div>
                <div className="h-20 bg-gray-300 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="w-full py-16 bg-[#FAFAFF]">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-[#171740] mb-4">
              Professional Recommendations
            </h2>
            <p className="text-red-500">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  if (recommendations.length === 0) {
    return (
      <section className="w-full py-16 bg-[#FAFAFF]">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-[#171740] mb-4">
              Professional Recommendations
            </h2>
            <p className="text-[#242464]">
              No recommendations available at the moment.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full py-16 bg-[#FAFAFF]">
      <div className="container mx-auto px-4">
        {/* 섹션 헤더 */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-[#171740] mb-4">
            Professional Recommendations
          </h2>
          <p className="text-lg text-gray-600 mb-12 max-w-3xl mx-auto">
            See what industry professionals and clients say about working with
            UTIP&apos;s team
          </p>
        </div>

        {/* 추천 카드들 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {recommendations.map((recommendation) => (
            <LinkedInRecommendationCard
              key={recommendation.id}
              recommendation={recommendation}
            />
          ))}
        </div>

        <div className="text-center mt-8">
          <Link href="/linked-in-recommendations" className="text-blue-500">
            See more recommendations &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
