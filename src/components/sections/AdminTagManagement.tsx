"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Spinner from "@/components/ui/Spinner";

interface Tag {
  id: number;
  tag_name: string;
  usage_count: number;
}

export default function AdminTagManagement() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newTagName, setNewTagName] = useState("");
  const [editTagName, setEditTagName] = useState("");
  const [message, setMessage] = useState("");

  const fetchTags = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/tags");
      if (response.ok) {
        const data = await response.json();
        setTags(data);
      }
    } catch {
      console.error("Error fetching tags");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;

    try {
      setActionLoading(-1); // -1은 새 태그 추가를 의미
      const response = await fetch("/api/admin/tags", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ tag_name: newTagName.trim() }),
      });

      if (response.ok) {
        const newTag = await response.json();
        setTags((prev) => [{ ...newTag, usage_count: 0 }, ...prev]);
        setNewTagName("");
        setShowAddForm(false);
        setMessage("Tag has been successfully added.");
      } else {
        const error = await response.json();
        setMessage(`Error: ${error.error}`);
      }
    } catch {
      setMessage("Network error occurred.");
    } finally {
      setActionLoading(null);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const handleEditTag = (tag: Tag) => {
    setEditingId(tag.id);
    setEditTagName(tag.tag_name);
  };

  const handleSaveEdit = async (id: number) => {
    if (!editTagName.trim()) return;

    try {
      setActionLoading(id);
      const response = await fetch("/api/admin/tags", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, tag_name: editTagName.trim() }),
      });

      if (response.ok) {
        const updatedTag = await response.json();
        setTags((prev) =>
          prev.map((tag) =>
            tag.id === id ? { ...tag, tag_name: updatedTag.tag_name } : tag
          )
        );
        setEditingId(null);
        setEditTagName("");
        setMessage("Tag has been successfully updated.");
      } else {
        throw new Error("Failed to update tag");
      }
    } catch (error) {
      console.error("Error updating tag:", error);
      setMessage("Failed to update tag. Please try again.");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditTagName("");
  };

  const handleDeleteTag = async (id: number, tagName: string) => {
    if (!confirm(`Are you sure you want to delete the tag "${tagName}"?`))
      return;

    try {
      setActionLoading(id);
      const response = await fetch(`/api/admin/tags`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        setTags((prev) => prev.filter((tag) => tag.id !== id));
        setMessage("Tag has been successfully deleted.");
        setTimeout(() => setMessage(""), 3000);
      } else {
        throw new Error("Failed to delete tag");
      }
    } catch (error) {
      console.error("Error deleting tag:", error);
      setMessage("Failed to delete tag. Please try again.");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setActionLoading(null);
    }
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
        <h2 className="text-xl font-semibold">Tag Management</h2>
        <div className="flex gap-3">
          <Button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-[#717f64] hover:bg-[#5F6A52] text-white"
          >
            {showAddForm ? "Cancel" : "Add New Tag"}
          </Button>
          <Button
            onClick={fetchTags}
            variant="outline"
            className="text-[#717f64] border-[#717f64] hover:bg-[#717f64] hover:text-white"
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* 메시지 표시 */}
      {message && (
        <div
          className={`p-3 rounded-md text-sm mb-4 ${
            message.includes("successfully")
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      {/* 새 태그 추가 폼 */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-lg border shadow-sm mb-6">
          <h3 className="text-lg font-semibold mb-4">Add New Tag</h3>
          <form onSubmit={handleAddTag} className="flex gap-3">
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="Enter tag name..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#717f64]"
              required
            />
            <Button
              type="submit"
              disabled={actionLoading === -1}
              className="bg-[#717f64] hover:bg-[#5F6A52] text-white"
            >
              {actionLoading === -1 ? <Spinner /> : "Add"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowAddForm(false);
                setNewTagName("");
              }}
              disabled={actionLoading === -1}
            >
              Cancel
            </Button>
          </form>
        </div>
      )}

      {/* 태그 목록 */}
      {tags.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No tags registered.
        </div>
      ) : (
        <div className="bg-white rounded-lg border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tag Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Usage Count
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {tags.map((tag) => (
                  <tr key={tag.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {tag.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {editingId === tag.id ? (
                        <input
                          type="text"
                          value={editTagName}
                          onChange={(e) => setEditTagName(e.target.value)}
                          className="px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#717f64]"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleSaveEdit(tag.id);
                            } else if (e.key === "Escape") {
                              handleCancelEdit();
                            }
                          }}
                          autoFocus
                        />
                      ) : (
                        <span className="text-sm font-medium text-gray-900">
                          {tag.tag_name}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          tag.usage_count > 0
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {tag.usage_count} course{tag.usage_count > 1 && "s"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {editingId === tag.id ? (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleSaveEdit(tag.id)}
                            disabled={actionLoading === tag.id}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            {actionLoading === tag.id ? <Spinner /> : "Save"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={handleCancelEdit}
                            disabled={actionLoading === tag.id}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditTag(tag)}
                            disabled={actionLoading === tag.id}
                            className="text-blue-600 border-blue-600 hover:bg-blue-600 hover:text-white"
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              handleDeleteTag(tag.id, tag.tag_name)
                            }
                            disabled={
                              actionLoading === tag.id || tag.usage_count > 0
                            }
                            title={
                              tag.usage_count > 0
                                ? "Tags in use cannot be deleted. Please remove the tag from all courses first."
                                : "Delete tag"
                            }
                          >
                            {actionLoading === tag.id ? <Spinner /> : "Delete"}
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 통계 정보 */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="text-lg font-medium text-gray-900">Total Tags</h3>
          <p className="text-2xl font-semibold text-[#717f64]">{tags.length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="text-lg font-medium text-gray-900">Tags in Use</h3>
          <p className="text-2xl font-semibold text-green-600">
            {tags.filter((tag) => tag.usage_count > 0).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="text-lg font-medium text-gray-900">Unused Tags</h3>
          <p className="text-2xl font-semibold text-gray-600">
            {tags.filter((tag) => tag.usage_count === 0).length}
          </p>
        </div>
      </div>
    </div>
  );
}
