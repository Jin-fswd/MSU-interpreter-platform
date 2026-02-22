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

const DEFAULT_PROFILE_IMAGE_URL = "/images/other/unnamed.png";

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
  const [addProfileImageFile, setAddProfileImageFile] = useState<File | null>(
    null
  );
  const [editProfileImageFile, setEditProfileImageFile] = useState<File | null>(
    null
  );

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

  const uploadProfileImage = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const uploadRes = await fetch("/api/courses/uploads", {
      method: "POST",
      body: formData,
    });

    if (!uploadRes.ok) {
      throw new Error("Image upload failed");
    }

    const uploadData = await uploadRes.json();
    if (!uploadData?.filePath) {
      throw new Error("Uploaded image URL was not returned");
    }

    return uploadData.filePath as string;
  };

  const resolveProfileImageUrl = async (
    inputUrl: string,
    file: File | null
  ) => {
    if (file) {
      return uploadProfileImage(file);
    }
    return inputUrl.trim() || DEFAULT_PROFILE_IMAGE_URL;
  };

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
    setEditProfileImageFile(null);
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
      const profileImageUrl = await resolveProfileImageUrl(
        editFormData.profile_image_url,
        editProfileImageFile
      );

      const response = await fetch("/api/admin/linkedin-recommendations", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          ...editFormData,
          profile_image_url: profileImageUrl,
        }),
      });

      if (response.ok) {
        setRecommendations((prev) =>
          prev.map((rec) =>
            rec.id === id
              ? {
                  ...rec,
                  recommender_name: editFormData.recommender_name,
                  profile_image_url: profileImageUrl,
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
        alert(`Update failed: ${error.error}`);
      }
    } catch (error) {
      console.error("Error updating recommendation:", error);
      alert("Network error occurred");
    } finally {
      setActionLoading(null);
    }
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditProfileImageFile(null);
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

  const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setEditProfileImageFile(file);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this recommendation?"))
      return;

    setActionLoading(id);
    try {
      const response = await fetch(`/api/linkedin-recommendations`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        setRecommendations((prev) => prev.filter((rec) => rec.id !== id));
      } else {
        const error = await response.json();
        alert(`Delete failed: ${error.error}`);
      }
    } catch (error) {
      console.error("Error deleting recommendation:", error);
      alert("Network error occurred");
    } finally {
      setActionLoading(null);
    }
  };

  const handleAddFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) {
      setAddFormMessage("Login information is required.");
      return;
    }

    setAddFormLoading(true);
    setAddFormMessage("");

    try {
      const profileImageUrl = await resolveProfileImageUrl(
        addFormData.profile_image_url,
        addProfileImageFile
      );

      // Add recommendation (using current logged in admin email)
      const response = await fetch("/api/linkedin-recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...addFormData,
          profile_image_url: profileImageUrl,
          userEmail: user.email, // Use current logged in admin email
        }),
      });

      if (response.ok) {
        const newRec = await response.json();

        // Immediately approve the recommendation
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
          setAddFormMessage("Recommendation added successfully and approved.");
          setAddFormData({
            recommender_name: "",
            profile_image_url: "",
            content: "",
            position: "",
            company: "",
          });
          setAddProfileImageFile(null);
          fetchRecommendations(); // Refresh list
          setShowAddForm(false);
        } else {
          setAddFormMessage("Recommendation added but approval failed.");
        }
      } else {
        const errorData = await response.json();
        setAddFormMessage(`Error: ${errorData.error || "Addition failed."}`);
      }
    } catch {
      setAddFormMessage("Network error occurred.");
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

  const handleAddFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setAddProfileImageFile(file);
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
            {showAddForm ? "Cancel" : "Add New Recommendation"}
          </Button>
          <Button
            onClick={fetchRecommendations}
            variant="outline"
            className="text-[#717f64] border-[#717f64] hover:bg-[#717f64] hover:text-white"
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Add new recommendation form */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-lg border shadow-sm mb-6">
          <h3 className="text-lg font-semibold mb-4">
            Add New LinkedIn Recommendation
          </h3>
          <form onSubmit={handleAddFormSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recommender Name *
              </label>
              <input
                type="text"
                name="recommender_name"
                value={addFormData.recommender_name}
                onChange={handleAddFormChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                placeholder="Recommender's Name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Profile Image URL (optional)
              </label>
              <input
                type="url"
                name="profile_image_url"
                value={addFormData.profile_image_url}
                onChange={handleAddFormChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                placeholder="https://example.com/profile-image.jpg (optional)"
              />
              <div className="mt-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Or attach profile photo (uploads to GCS)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAddFileChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {addProfileImageFile && (
                  <p className="text-sm text-gray-600 mt-1">
                    Selected file: {addProfileImageFile.name}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Position
                </label>
                <input
                  type="text"
                  name="position"
                  value={addFormData.position}
                  onChange={handleAddFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                  placeholder="e.g: Senior Developer"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Name
                </label>
                <input
                  type="text"
                  name="company"
                  value={addFormData.company}
                  onChange={handleAddFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                  placeholder="e.g: Google"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recommendation Content *
              </label>
              <textarea
                name="content"
                value={addFormData.content}
                onChange={handleAddFormChange}
                required
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                placeholder="Enter LinkedIn recommendation content..."
              />
            </div>

            {addFormMessage && (
              <div
                className={`p-3 rounded-md text-sm ${
                  addFormMessage.includes("successfully")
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
                {addFormLoading
                  ? "Adding..."
                  : "Add Recommendation and Approve"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAddForm(false)}
                disabled={addFormLoading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Existing recommendation list */}
      {recommendations.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No LinkedIn recommendations registered.
        </div>
      ) : (
        <div className="space-y-4">
          {recommendations.map((rec) => (
            <div
              key={rec.id}
              className="bg-white border border-gray-200 rounded-lg p-6"
            >
              {editingId === rec.id ? (
                // Edit mode
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Recommender Name *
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
                        Profile Image URL (optional)
                      </label>
                      <input
                        type="url"
                        name="profile_image_url"
                        value={editFormData.profile_image_url}
                        onChange={handleEditFormChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                      />
                      <div className="mt-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Or attach profile photo (uploads to GCS)
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleEditFileChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        />
                        {editProfileImageFile && (
                          <p className="text-sm text-gray-600 mt-1">
                            Selected file: {editProfileImageFile.name}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Position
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
                        Company Name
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
                      Recommendation Content *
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
                      {actionLoading === rec.id ? <Spinner /> : "Save"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleEditCancel}
                      disabled={actionLoading === rec.id}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                // View mode
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="w-16 h-16 rounded-full overflow-hidden border flex-shrink-0">
                      <Image
                        src={rec.profile_image_url || DEFAULT_PROFILE_IMAGE_URL}
                        alt={rec.recommender_name}
                        width={64}
                        height={64}
                        sizes="64px"
                        unoptimized
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const img = e.currentTarget as HTMLImageElement;
                          img.src = DEFAULT_PROFILE_IMAGE_URL;
                        }}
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
                        &ldquo;{rec.content}&rdquo;
                      </blockquote>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>Submitted by: {rec.user_email}</span>
                        <span>
                          Status:
                          <span
                            className={`ml-1 px-2 py-1 rounded-full text-xs font-medium ${
                              rec.is_active === 1
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {rec.is_active === 1 ? "Approved" : "Pending"}
                          </span>
                        </span>
                        <span>
                          {new Date(rec.created_at).toLocaleDateString("en-US")}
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
                      Edit
                    </Button>
                    {rec.is_active === 0 ? (
                      <Button
                        size="sm"
                        onClick={() => handleStatusUpdate(rec.id, 1)}
                        disabled={actionLoading === rec.id}
                        className="bg-green-600 hover:bg-green-700 text-white text-xs"
                      >
                        {actionLoading === rec.id ? <Spinner /> : "Approve"}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusUpdate(rec.id, 0)}
                        disabled={actionLoading === rec.id}
                        className="text-yellow-600 border-yellow-600 hover:bg-yellow-600 hover:text-white text-xs"
                      >
                        {actionLoading === rec.id ? <Spinner /> : "Pending"}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(rec.id)}
                      disabled={actionLoading === rec.id}
                      className="text-xs"
                    >
                      {actionLoading === rec.id ? <Spinner /> : "Delete"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Statistics information */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="text-lg font-medium text-gray-900">
            Total Recommendations
          </h3>
          <p className="text-2xl font-semibold text-[#717f64]">
            {recommendations.length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="text-lg font-medium text-gray-900">
            Approved Recommendations
          </h3>
          <p className="text-2xl font-semibold text-green-600">
            {recommendations.filter((rec) => rec.is_active === 1).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="text-lg font-medium text-gray-900">
            Pending Recommendations
          </h3>
          <p className="text-2xl font-semibold text-yellow-600">
            {recommendations.filter((rec) => rec.is_active === 0).length}
          </p>
        </div>
      </div>
    </div>
  );
}
