"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { LinkedinRecommendation } from "@/db/schema";

interface LinkedInRecommendationCardProps {
  recommendation: LinkedinRecommendation;
}

const DEFAULT_PROFILE_IMAGE_URL = "/images/other/unnamed.png";

export default function LinkedInRecommendationCard({
  recommendation,
}: LinkedInRecommendationCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [imageSrc, setImageSrc] = useState(
    recommendation.profile_image_url || DEFAULT_PROFILE_IMAGE_URL
  );

  useEffect(() => {
    setImageFailed(false);
    setImageSrc(recommendation.profile_image_url || DEFAULT_PROFILE_IMAGE_URL);
  }, [recommendation.profile_image_url]);

  const initial = useMemo(() => {
    const name = recommendation.recommender_name?.trim();
    return name ? name[0]!.toUpperCase() : "U";
  }, [recommendation.recommender_name]);

  return (
    <div className="flex flex-col items-center text-center bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
      {/* 프로필 이미지 */}
      <div className="w-16 h-16 rounded-full overflow-hidden mb-4 border-2 border-[#E0E0FF]">
        {imageFailed ? (
          <div className="w-full h-full flex items-center justify-center bg-[#FAFAFF] text-[#171740] font-semibold">
            {initial}
          </div>
        ) : (
          <Image
            src={imageSrc}
            alt={`${recommendation.recommender_name} profile`}
            width={64}
            height={64}
            sizes="64px"
            unoptimized
            referrerPolicy="no-referrer"
            onError={() => {
              if (imageSrc !== DEFAULT_PROFILE_IMAGE_URL) {
                setImageSrc(DEFAULT_PROFILE_IMAGE_URL);
                return;
              }
              setImageFailed(true);
            }}
            className="w-full h-full object-cover"
          />
        )}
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
      <blockquote className="text-gray-700 italic mb-4">
        &ldquo;{recommendation.content}&rdquo;
      </blockquote>
    </div>
  );
}
