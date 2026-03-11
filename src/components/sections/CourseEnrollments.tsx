"use client";

import { useState, useEffect } from "react";
import {
  IoClose,
  IoPersonOutline,
  IoAdd,
  IoTrash,
  IoSearch,
} from "react-icons/io5";

interface Enrollment {
  id: number;
  userId: number;
  username: string;
  firstname: string | null;
  lastname: string | null;
  email: string;
  languageSpoken: string | null;
  courseTitle: string;
}

interface User {
  id: number;
  username: string;
  firstname: string | null;
  lastname: string | null;
  email: string;
  languageSpoken: string | null;
}

interface CourseEnrollmentsProps {
  courseId: number;
  courseTitle: string;
  onClose: () => void;
  onEnrollmentChange?: () => void;
}

export default function CourseEnrollments({
  courseId,
  courseTitle,
  onClose,
  onEnrollmentChange,
}: CourseEnrollmentsProps) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    fetchEnrollments();
  }, [courseId]);

  // 검색어 변경 시 사용자 검색
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchUsers(searchQuery);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, courseId]);

  const getDisplayName = (enrollment: Enrollment) => {
    if (enrollment.firstname && enrollment.lastname) {
      return `${enrollment.firstname} ${enrollment.lastname}`;
    }
    return enrollment.username;
  };

  const getUserDisplayName = (user: User) => {
    if (user.firstname && user.lastname) {
      return `${user.firstname} ${user.lastname}`;
    }
    return user.username;
  };

  // 사용자 검색
  const searchUsers = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(
        `/api/admin/users/search?q=${encodeURIComponent(
          query
        )}&courseId=${courseId}&excludeEnrolled=true`
      );
      if (response.ok) {
        const users = await response.json();
        setSearchResults(users);
      }
    } catch (error) {
      console.error("Error searching users:", error);
    } finally {
      setIsSearching(false);
    }
  };

  // 사용자를 코스에 추가
  const addUserToCourse = async (userId: number) => {
    setIsAdding(true);
    try {
      const response = await fetch("/api/admin/course-enrollments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          courseId,
          userId,
        }),
      });

      if (response.ok) {
        // 등록 목록 새로고침
        fetchEnrollments();
        // 검색 결과에서 해당 사용자 제거
        setSearchResults((prev) => prev.filter((user) => user.id !== userId));
        setSearchQuery("");
        onEnrollmentChange?.();
      } else {
        const errorData = await response.json();
        alert(errorData.error || "Failed to add user.");
      }
    } catch (error) {
      console.error("Error adding user:", error);
      alert("An error occurred while adding the user.");
    } finally {
      setIsAdding(false);
    }
  };

  // 사용자를 코스에서 제거 (ban)
  const removeUserFromCourse = async (
    enrollmentId: number,
    username: string
  ) => {
    if (
      !confirm(`Are you sure you want to remove ${username} from this course?`)
    ) {
      return;
    }

    try {
      const response = await fetch(
        `/api/admin/course-enrollments?enrollmentId=${enrollmentId}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        // 등록 목록 새로고침
        fetchEnrollments();
        onEnrollmentChange?.();
      } else {
        const errorData = await response.json();
        alert(errorData.error || "Failed to remove user.");
      }
    } catch (error) {
      console.error("Error removing user:", error);
      alert("An error occurred while removing the user.");
    }
  };

  const fetchEnrollments = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/admin/course-enrollments?courseId=${courseId}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch enrollments");
      }

      const data = await response.json();
      setEnrollments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Enrolled Members</h2>
          <p className="text-sm text-gray-600 mt-1">{courseTitle}</p>
        </div>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <IoClose size={24} className="text-gray-500" />
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-300 rounded w-1/3 mb-2"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-8">
          <div className="text-red-500 mb-2">An error occurred</div>
          <div className="text-sm text-gray-600">{error}</div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-gray-700">
              Total {enrollments.length} enrolled
            </span>
            <button
              onClick={() => setShowAddUser(!showAddUser)}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <IoAdd size={16} className="mr-1" />
              Add Member
            </button>
          </div>

          {/* 회원 추가 섹션 */}
          {showAddUser && (
            <div className="bg-gray-50 p-4 rounded-lg mb-4">
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                Add New Member
              </h4>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <IoSearch className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by username..."
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
              </div>

              {/* 검색 결과 */}
              {isSearching && (
                <div className="mt-2 text-sm text-gray-500">Searching...</div>
              )}

              {searchResults.length > 0 && (
                <div className="mt-3 max-h-40 overflow-y-auto">
                  {searchResults.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-2 hover:bg-gray-100 rounded"
                    >
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {getUserDisplayName(user)}
                        </div>
                        <div className="text-xs text-gray-500">
                          @{user.username} • {user.email}
                        </div>
                      </div>
                      <button
                        onClick={() => addUserToCourse(user.id)}
                        disabled={isAdding}
                        className="ml-2 inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                      >
                        {isAdding ? "Adding..." : "Add"}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {searchQuery && !isSearching && searchResults.length === 0 && (
                <div className="mt-2 text-sm text-gray-500">
                  No search results found.
                </div>
              )}
            </div>
          )}

          {enrollments.length === 0 ? (
            <div className="text-center py-12">
              <IoPersonOutline size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No enrolled members
              </h3>
              <p className="text-gray-600">
                No members have enrolled in this course yet.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {enrollments.map((enrollment) => (
                <div
                  key={enrollment.id}
                  className="flex items-center space-x-3 p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <IoPersonOutline size={20} className="text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {getDisplayName(enrollment)}
                      </h4>
                      <span className="text-xs text-gray-500">
                        (@{enrollment.username})
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 mt-1">
                      <p className="text-sm text-gray-600 truncate">
                        {enrollment.email}
                      </p>
                      {enrollment.languageSpoken && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {enrollment.languageSpoken}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="text-xs text-gray-500">
                      ID: {enrollment.userId}
                    </div>
                    <button
                      onClick={() =>
                        removeUserFromCourse(
                          enrollment.id,
                          getDisplayName(enrollment)
                        )
                      }
                      className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                      title="Remove Member"
                    >
                      <IoTrash size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
