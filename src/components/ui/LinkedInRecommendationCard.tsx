"use client";

import Image from "next/image";
import { LinkedinRecommendation } from "@/db/schema";

interface LinkedInRecommendationCardProps {
  recommendation: LinkedinRecommendation;
}

export default function LinkedInRecommendationCard({
  recommendation,
}: LinkedInRecommendationCardProps) {
  return (
    <div className="flex flex-col items-center text-center bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
      {/* 프로필 이미지 */}
      <div className="w-16 h-16 rounded-full overflow-hidden mb-4 border-2 border-[#E0E0FF]">
        <Image
          src={recommendation.profile_image_url}
          alt={`${recommendation.recommender_name} profile`}
          width={64}
          height={64}
          className="w-full h-full object-cover"
        />
      </div>

      {/* 추천자 이름 */}
      <h3 className="text-lg font-semibold text-[#171740] mb-1">
        {recommendation.recommender_name}
      </h3>

      {/* 직책 및 회사 */}
      {(recommendation.position || recommendation.company) && (
        <p className="text-sm text-gray-600 mb-3">
          {recommendation.position}
          {recommendation.position && recommendation.company && " at "}
          {recommendation.company}
        </p>
      )}

      {/* 추천 내용 */}
      <blockquote className="text-[#242464] text-sm leading-relaxed italic">
        "{recommendation.content}"
      </blockquote>
    </div>
  );
}
