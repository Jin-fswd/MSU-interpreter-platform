'use client';

import Card from "@/components/ui/Card";
import CourseCard from "@/components/ui/CourseCard";
import { useEffect, useState } from "react";
import { getAllCourses, getAllCoursesWithPurchaseStatus } from "@/db/queries/courses";
import { Course } from "@/db/schema";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";

interface CardWithPurchaseStatus extends Course {
    isPurchased?: boolean;
}

export default function CoursesPage() {
    const { isAuthenticated, isLoading, user } = useKindeBrowserClient();
    const [courses, setCourses] = useState<CardWithPurchaseStatus[]>([]);

    useEffect(() => {
        const initializeCourses = async () => {
            if (isLoading) return;

            if (isAuthenticated && user?.email) {
                const courses = await getAllCoursesWithPurchaseStatus(user.email);
                setCourses(courses);
            } else {
                const courses = await getAllCourses();
                setCourses(courses);
            }
        };

        initializeCourses();
    }, [isLoading, isAuthenticated, user?.email]);

    return (
        <div className="w-full max-w-6xl mx-auto px-4 mb-12 text-black">
            <div className="flex flex-col justify-center items-center my-12">
                <h1 className="text-5xl font-semibold">Courses</h1>
                <span className="text-center my-6">
                    Explore UTIP’s professional training programs designed for interpreters and translators. Our courses combine practical knowledge, industry insights, and real-world scenarios to help you thrive in the language services field.
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-center items-center">
                {/* 나중에 auth 다 만들면, 로그인 상태 확인 후에 가격 혹은 start learning 보여주도록 바꿔야 할듯. */}
                {courses.map((course) => (
                    <CourseCard
                        key={course.id}
                        id={course.id}
                        title={course.title}
                        shortDescription={course.shortDescription}
                        buttonText="Add to Cart"
                        price={course.price}
                        isPurchased={course?.isPurchased}
                        imageSrc={course.imageUrl}
                    />
                ))}
            </div>
        </div>
    );
}