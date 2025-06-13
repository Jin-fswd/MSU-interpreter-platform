"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Spinner from "@/components/ui/Spinner";
import Image from "next/image";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";

interface LinkedInRecommendation {
  id: number;
  user_email: string;
  recommender_name: string;
  profile_image_url: string;
  content: string;
  position?: string | null;
  company?: string | null;
  is_active: number;
  created_at: string;
}

interface NewRecommendationForm {
  recommender_name: string;
  profile_image_url: string;
  content: string;
  position: string;
  company: string;
}

export default function AdminLinkedInRecommendations() {
  const { user } = useKindeBrowserClient();
  const [recommendations, setRecommendations] = useState<
    LinkedInRecommendation[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState<NewRecommendationForm>({
    recommender_name: "",
    profile_image_url: "",
    content: "",
    position: "",
    company: "",
  });
  const [addFormData, setAddFormData] = useState<NewRecommendationForm>({
    recommender_name: "",
    profile_image_url: "",
    content: "",
    position: "",
    company: "",
  });
  const [addFormLoading, setAddFormLoading] = useState(false);
  const [addFormMessage, setAddFormMessage] = useState("");

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/linkedin-recommendations");
      if (response.ok) {
        const data = await response.json();
        setRecommendations(data);
      }
    } catch (error) {
      console.error("Error fetching recommendations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const handleStatusUpdate = async (id: number, is_active: number) => {
    try {
      setActionLoading(id);
      const response = await fetch("/api/admin/linkedin-recommendations", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, is_active }),
      });

      if (response.ok) {
        setRecommendations((prev) =>
          prev.map((rec) => (rec.id === id ? { ...rec, is_active } : rec))
        );
      }
    } catch (error) {
      console.error("Error updating recommendation:", error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleEdit = (rec: LinkedInRecommendation) => {
    setEditingId(rec.id);
    setEditFormData({
      recommender_name: rec.recommender_name,
      profile_image_url: rec.profile_image_url,
      content: rec.content,
      position: rec.position || "",
      company: rec.company || "",
    });
  };

  const handleEditSave = async (id: number) => {
    try {
      setActionLoading(id);
      const response = await fetch("/api/admin/linkedin-recommendations", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          ...editFormData,
        }),
      });

      if (response.ok) {
        const updatedRec = await response.json();
        setRecommendations((prev) =>
          prev.map((rec) =>
            rec.id === id
              ? {
                  ...rec,
                  recommender_name: editFormData.recommender_name,
                  profile_image_url: editFormData.profile_image_url,
                  content: editFormData.content,
                  position: editFormData.position || null,
                  company: editFormData.company || null,
                }
              : rec
          )
        );
        setEditingId(null);
      } else {
        const error = await response.json();
        alert(`수정 실패: ${error.error}`);
      }
    } catch (error) {
      console.error("Error updating recommendation:", error);
      alert("네트워크 오류가 발생했습니다.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditFormData({
      recommender_name: "",
      profile_image_url: "",
      content: "",
      position: "",
      company: "",
    });
  };

  const handleEditFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDelete = async (id: number) => {
    if (!confirm("이 추천을 삭제하시겠습니까?")) return;

    try {
      setActionLoading(id);
      const response = await fetch(
        `/api/admin/linkedin-recommendations?id=${id}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        setRecommendations((prev) => prev.filter((rec) => rec.id !== id));
      }
    } catch (error) {
      console.error("Error deleting recommendation:", error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleAddFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) {
      setAddFormMessage("로그인 정보가 필요합니다.");
      return;
    }

    setAddFormLoading(true);
    setAddFormMessage("");

    try {
      // 먼저 추천을 추가 (현재 로그인한 관리자 이메일 사용)
      const addResponse = await fetch("/api/linkedin-recommendations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userEmail: user.email, // 현재 로그인한 관리자 이메일 사용
          recommender_name: addFormData.recommender_name,
          profile_image_url: addFormData.profile_image_url,
          content: addFormData.content,
          position: addFormData.position || null,
          company: addFormData.company || null,
        }),
      });

      if (addResponse.ok) {
        const newRec = await addResponse.json();

        // 즉시 승인 상태로 변경
        const approveResponse = await fetch(
          "/api/admin/linkedin-recommendations",
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ id: newRec.id, is_active: 1 }),
          }
        );

        if (approveResponse.ok) {
          setAddFormMessage("추천이 성공적으로 추가되고 승인되었습니다.");
          setAddFormData({
            recommender_name: "",
            profile_image_url: "",
            content: "",
            position: "",
            company: "",
          });
          fetchRecommendations(); // 목록 새로고침
          setShowAddForm(false);
        } else {
          setAddFormMessage("추천은 추가되었지만 승인에 실패했습니다.");
        }
      } else {
        const error = await addResponse.json();
        setAddFormMessage(`오류: ${error.error || "추가에 실패했습니다."}`);
      }
    } catch (error) {
      setAddFormMessage("네트워크 오류가 발생했습니다.");
    } finally {
      setAddFormLoading(false);
    }
  };

  const handleAddFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setAddFormData((prev) => ({ ...prev, [name]: value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Spinner />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">
          LinkedIn Recommendations Management
        </h2>
        <div className="flex gap-3">
          <Button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-[#717f64] hover:bg-[#5F6A52] text-white"
          >
            {showAddForm ? "취소" : "새 추천 추가"}
          </Button>
          <Button
            onClick={fetchRecommendations}
            variant="outline"
            className="text-[#717f64] border-[#717f64] hover:bg-[#717f64] hover:text-white"
          >
            새로고침
          </Button>
        </div>
      </div>

      {/* 새 추천 추가 폼 */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-lg border shadow-sm mb-6">
          <h3 className="text-lg font-semibold mb-4">새 LinkedIn 추천 추가</h3>
          <form onSubmit={handleAddFormSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                추천자 이름 *
              </label>
              <input
                type="text"
                name="recommender_name"
                value={addFormData.recommender_name}
                onChange={handleAddFormChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                placeholder="추천자의 이름"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                프로필 이미지 URL *
              </label>
              <input
                type="url"
                name="profile_image_url"
                value={addFormData.profile_image_url}
                onChange={handleAddFormChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                placeholder="https://example.com/profile-image.jpg"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  직책
                </label>
                <input
                  type="text"
                  name="position"
                  value={addFormData.position}
                  onChange={handleAddFormChange}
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
                  value={addFormData.company}
                  onChange={handleAddFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                  placeholder="예: Google"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                추천 내용 *
              </label>
              <textarea
                name="content"
                value={addFormData.content}
                onChange={handleAddFormChange}
                required
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                placeholder="LinkedIn 추천 내용을 입력하세요..."
              />
            </div>

            {addFormMessage && (
              <div
                className={`p-3 rounded-md text-sm ${
                  addFormMessage.includes("성공")
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {addFormMessage}
              </div>
            )}

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={addFormLoading}
                className="bg-[#717f64] hover:bg-[#5F6A52] text-white"
              >
                {addFormLoading ? "추가 중..." : "추천 추가 및 승인"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAddForm(false)}
                disabled={addFormLoading}
              >
                취소
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* 기존 추천 목록 */}
      {recommendations.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          등록된 LinkedIn 추천이 없습니다.
        </div>
      ) : (
        <div className="space-y-4">
          {recommendations.map((rec) => (
            <div
              key={rec.id}
              className="bg-white border border-gray-200 rounded-lg p-6"
            >
              {editingId === rec.id ? (
                // 수정 모드
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        추천자 이름 *
                      </label>
                      <input
                        type="text"
                        name="recommender_name"
                        value={editFormData.recommender_name}
                        onChange={handleEditFormChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        프로필 이미지 URL *
                      </label>
                      <input
                        type="url"
                        name="profile_image_url"
                        value={editFormData.profile_image_url}
                        onChange={handleEditFormChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        직책
                      </label>
                      <input
                        type="text"
                        name="position"
                        value={editFormData.position}
                        onChange={handleEditFormChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        회사명
                      </label>
                      <input
                        type="text"
                        name="company"
                        value={editFormData.company}
                        onChange={handleEditFormChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      추천 내용 *
                    </label>
                    <textarea
                      name="content"
                      value={editFormData.content}
                      onChange={handleEditFormChange}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleEditSave(rec.id)}
                      disabled={actionLoading === rec.id}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      {actionLoading === rec.id ? <Spinner /> : "저장"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleEditCancel}
                      disabled={actionLoading === rec.id}
                    >
                      취소
                    </Button>
                  </div>
                </div>
              ) : (
                // 보기 모드
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="w-16 h-16 rounded-full overflow-hidden border flex-shrink-0">
                      <Image
                        src={rec.profile_image_url}
                        alt={rec.recommender_name}
                        width={64}
                        height={64}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">
                        {rec.recommender_name}
                      </h3>
                      {(rec.position || rec.company) && (
                        <p className="text-sm text-gray-600 mb-2">
                          {rec.position}
                          {rec.position && rec.company && " at "}
                          {rec.company}
                        </p>
                      )}
                      <blockquote className="text-gray-700 italic mb-3">
                        "{rec.content}"
                      </blockquote>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>제출자: {rec.user_email}</span>
                        <span>
                          상태:
                          <span
                            className={`ml-1 px-2 py-1 rounded-full text-xs font-medium ${
                              rec.is_active === 1
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {rec.is_active === 1 ? "승인됨" : "대기중"}
                          </span>
                        </span>
                        <span>
                          {new Date(rec.created_at).toLocaleDateString("ko-KR")}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 ml-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(rec)}
                      disabled={actionLoading === rec.id}
                      className="text-blue-600 border-blue-600 hover:bg-blue-600 hover:text-white text-xs"
                    >
                      수정
                    </Button>
                    {rec.is_active === 0 ? (
                      <Button
                        size="sm"
                        onClick={() => handleStatusUpdate(rec.id, 1)}
                        disabled={actionLoading === rec.id}
                        className="bg-green-600 hover:bg-green-700 text-white text-xs"
                      >
                        {actionLoading === rec.id ? <Spinner /> : "승인"}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusUpdate(rec.id, 0)}
                        disabled={actionLoading === rec.id}
                        className="text-yellow-600 border-yellow-600 hover:bg-yellow-600 hover:text-white text-xs"
                      >
                        {actionLoading === rec.id ? <Spinner /> : "대기"}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(rec.id)}
                      disabled={actionLoading === rec.id}
                      className="text-xs"
                    >
                      {actionLoading === rec.id ? <Spinner /> : "삭제"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 통계 정보 */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="text-lg font-medium text-gray-900">전체 추천</h3>
          <p className="text-2xl font-semibold text-[#717f64]">
            {recommendations.length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="text-lg font-medium text-gray-900">승인된 추천</h3>
          <p className="text-2xl font-semibold text-green-600">
            {recommendations.filter((rec) => rec.is_active === 1).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="text-lg font-medium text-gray-900">대기중인 추천</h3>
          <p className="text-2xl font-semibold text-yellow-600">
            {recommendations.filter((rec) => rec.is_active === 0).length}
          </p>
        </div>
      </div>
    </div>
  );
}
