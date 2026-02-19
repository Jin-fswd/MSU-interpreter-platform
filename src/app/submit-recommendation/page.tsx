"use client";

import LinkedInRecommendationForm from "@/components/ui/LinkedInRecommendationForm";

export default function SubmitRecommendationPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#171740] mb-4">
            Share Your LinkedIn Recommendation
          </h1>
          <p className="text-lg text-[#242464] max-w-2xl mx-auto">
            Help others discover MSU INSTITUDE by sharing your professional
            recommendation. Your testimonial will be reviewed and may be
            featured on our main page.
          </p>
        </div>

        <LinkedInRecommendationForm />
      </div>
    </div>
  );
}
