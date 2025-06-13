"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";

interface LinkedInRecommendationFormProps {
  onSuccess?: () => void;
}

export default function LinkedInRecommendationForm({
  onSuccess,
}: LinkedInRecommendationFormProps) {
  const { user } = useKindeBrowserClient();
  const [formData, setFormData] = useState({
    recommender_name: "",
    profile_image_url: "",
    content: "",
    position: "",
    company: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) {
      setMessage("로그인이 필요합니다.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/linkedin-recommendations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          userEmail: user.email,
        }),
      });

      if (response.ok) {
        setMessage(
          "추천이 성공적으로 제출되었습니다. 관리자 승인 후 표시됩니다."
        );
        setFormData({
          recommender_name: "",
          profile_image_url: "",
          content: "",
          position: "",
          company: "",
        });
        onSuccess?.();
      } else {
        const errorData = await response.json();
        setMessage(`오류: ${errorData.error || "제출에 실패했습니다."}`);
      }
    } catch {
      setMessage("네트워크 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-[#171740] mb-6">
        LinkedIn 추천 제출하기
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            추천자 이름 *
          </label>
          <input
            type="text"
            name="recommender_name"
            value={formData.recommender_name}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
            placeholder="추천자의 이름을 입력하세요"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            프로필 이미지 URL *
          </label>
          <input
            type="url"
            name="profile_image_url"
            value={formData.profile_image_url}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
            placeholder="https://example.com/profile-image.jpg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            직책
          </label>
          <input
            type="text"
            name="position"
            value={formData.position}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
            placeholder="예: Senior Developer"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            회사명
          </label>
          <input
            type="text"
            name="company"
            value={formData.company}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
            placeholder="예: Google"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            추천 내용 *
          </label>
          <textarea
            name="content"
            value={formData.content}
            onChange={handleChange}
            required
            rows={5}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
            placeholder="LinkedIn 추천 내용을 입력하세요..."
          />
        </div>

        {message && (
          <div
            className={`p-3 rounded-md text-sm ${
              message.includes("성공")
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-[#717f64] hover:bg-[#5F6A52] text-white"
        >
          {loading ? "제출 중..." : "추천 제출하기"}
        </Button>
      </form>

      <div className="mt-4 text-sm text-gray-600">
        <p className="font-medium">참고사항:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>제출된 추천은 관리자 승인 후 메인 페이지에 표시됩니다.</li>
          <li>최신 4개의 승인된 추천만 메인 페이지에 표시됩니다.</li>
          <li>프로필 이미지는 공개적으로 접근 가능한 URL이어야 합니다.</li>
        </ul>
      </div>
    </div>
  );
}
