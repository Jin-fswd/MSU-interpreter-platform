"use client";

import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { useEffect, useState } from "react";
import Link from "next/link";
import CourseCard from "../../components/ui/CourseCard";
import Image from "next/image";

// TODO: Replace with real API data later
const mockCourses = [
  {
    id: 1,
    title: "React Beginner Course",
    description: "From React basics to practical use!",
    imageUrl: "/images/other/alt_img.jpeg",
  },
  {
    id: 2,
    title: "Mastering TypeScript",
    description: "Start type-safe development with TS.",
    imageUrl: "/images/other/alt_img.jpeg",
  },
  {
    id: 3,
    title: "Mastering TypeScript",
    description: "Start type-safe development with TS.",
    imageUrl: "/images/other/alt_img.jpeg",
  },
];

export default function DashboardPage() {
  const { isAuthenticated, user, isLoading } = useKindeBrowserClient();
  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    if (user?.email) {
      fetch(`/api/my-courses?email=${encodeURIComponent(user.email)}`)
        .then((res) => res.json())
        .then((data) => setCourses(data));
    }
  }, [user?.email]);

  if (isLoading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="p-8 text-center">
        <p>Login is required.</p>
        <Link href="/" className="text-blue-600 underline">
          Go to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">My Dashboard</h1>
      <div className="flex flex-col md:flex-row gap-8 items-stretch">
        {/* User Info */}
        <div className="md:w-1/3 w-full md:mb-0 mb-8 p-6 bg-white rounded-2xl shadow flex flex-col items-center border border-gray-200">
          {/* 프로필 이미지/이니셜 */}
          {user?.picture ? (
            <Image
              src={user.picture}
              alt="Profile"
              width={96}
              height={96}
              className="w-24 h-24 rounded-full mb-4 object-cover border-4 border-blue-200 shadow"
            />
          ) : (
            <div className="w-24 h-24 rounded-full mb-4 bg-blue-400 flex items-center justify-center text-4xl font-bold text-white border-4 border-blue-200 shadow">
              {user?.given_name?.[0]?.toUpperCase() || "U"}
            </div>
          )}
          <div className="font-semibold text-xl mb-1 text-gray-800">
            My Information
          </div>
          <div className="w-10 h-1 bg-blue-200 rounded mb-4"></div>
          <div className="flex items-center gap-2 mb-2 text-gray-700">
            <svg
              className="w-5 h-5 text-blue-400"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5.121 17.804A13.937 13.937 0 0112 15c2.5 0 4.847.655 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span className="font-medium">{user?.given_name || "-"}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-700">
            <svg
              className="w-5 h-5 text-blue-400"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 12H8m8 0a4 4 0 10-8 0 4 4 0 008 0zm-8 0v1a4 4 0 008 0v-1"
              />
            </svg>
            <span className="text-sm">{user?.email}</span>
          </div>
        </div>
        {/* My Courses */}
        <div className="md:w-2/3 w-full">
          <div className="font-semibold text-lg mb-2">My Courses</div>
          {courses.length === 0 ? (
            <div className="text-gray-500">No courses registered.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {courses.map((course) => (
                <CourseCard
                  key={course.id}
                  id={course.id}
                  title={course.title}
                  shortDescription={course.description}
                  imageSrc={course.imageUrl}
                  buttonText="Enroll"
                  isPurchased={true}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
