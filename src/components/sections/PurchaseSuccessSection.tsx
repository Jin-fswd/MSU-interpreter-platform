"use client";

import { Course } from "@/db/schema";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaCheckCircle } from "react-icons/fa";
import { getCoursesByIds } from "@/db/queries/courses";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

export default function PurchaseSuccessSection() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const sessionId = searchParams.get("session_id");
    const [valid, setValid] = useState<boolean | null>(null);
    const [courses, setCourses] = useState<Course[] | null>(null);

    useEffect(() => {
        const validateSession = async () => {
            if (!sessionId) {
                router.replace("/cart");
                return;
            }

            const res = await fetch(`/api/checkout/verify?session_id=${sessionId}`);
            if (res.ok) {
                const result = await res.json();

                const courseIds = JSON.parse(result.courses);

                const courses = await getCoursesByIds(courseIds);

                setCourses(courses);

                setValid(true);
                localStorage.removeItem("cart");
            } else {
                router.replace("/cart");
            }
        };

        validateSession();
    }, [sessionId]);

    return (
        <div className="flex flex-col gap-4 justify-center items-center py-20">
            {valid !== null && (
                <FaCheckCircle className="text-6xl text-green-600" />
            )}
            <div className="flex flex-col justify-center items-center text-black">
                <h1 className="text-4xl font-semibold">{valid === null ? "Processing..." : "Payment Successful"}</h1>
                <p className="mt-4">{valid === null ? "We're processing your payment. Please wait." : "Thank you for your purchase."}</p>
            </div>
            <div className="shadow-md md:shadow-sm rounded-md text-black px-6 py-6 md:px-10 md:py-8">
                <h2 className="text-2xl font-semibold">Order Summary</h2>
                <div className="py-4">
                    {valid === null && courses === null ? (
                        <>
                            {Array.from({ length: 2 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="flex flex-row gap-6 px-3 py-4 items-center border-b border-gray-200"
                                >
                                    <Skeleton className="w-24 h-20 rounded-md flex-shrink-0" />
                                    <div className="flex justify-between w-full items-start">
                                        <div className="flex flex-col gap-2">
                                            <Skeleton className="h-4 w-48" />
                                            <Skeleton className="h-3 w-36" />
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            <Skeleton className="h-4 w-14" />
                                            <Skeleton className="h-3 w-20" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </>
                    ) : (
                        <>
                            {courses?.map((course) => {
                                return (
                                    <>
                                        <Link
                                            href={`/courses/${course.id}`}
                                            className="flex flex-row gap-6 justify-between items-center px-3 py-3 rounded-sm hover:bg-[#F0F2EF] border border-transparent hover:border-gray-300 transition"
                                        >
                                            <img
                                                width="15%"
                                                height="15%"
                                                src={course.imageUrl}
                                                alt={`${course.title} course image`}
                                                className="rounded-md"
                                            />
                                            <span className="flex-1">
                                                <p className="font-semibold underline underline-offset-2 text-sm sm:text-base">
                                                    {course.title}
                                                </p>
                                                <p className="text-xs text-gray-600">{course.shortDescription}</p>
                                            </span>
                                            <div className="flex flex-col items-end">
                                                <p className="text-sm font-semibold">${course.price}</p>
                                                <span className="text-xs text-blue-600">Start Now →</span>
                                            </div>
                                        </Link>
                                        <div className="w-full border-b border-gray-300 mt-2" />
                                    </>
                                )
                            })}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
