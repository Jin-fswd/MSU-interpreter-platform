'use client';

import CourseCard from "@/components/ui/CourseCard";
import CourseCardSkeleton from "@/components/ui/CourseCardSkeleton";
import { useEffect, useState } from "react";
import { getAllCourses, getAllCoursesWithPurchaseStatus } from "@/db/queries/courses";
import { Course } from "@/db/schema";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { toast } from "sonner"

interface CardWithPurchaseStatus extends Course {
    isPurchased?: boolean;
}

export default function CoursesPage() {
    const { isAuthenticated, isLoading, user } = useKindeBrowserClient();
    const [courses, setCourses] = useState<CardWithPurchaseStatus[]>([]);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState("customer");

    useEffect(() => {
        const initializeCourses = async () => {
            if (isLoading) return;
            try {
                if (isAuthenticated && user?.email) {
                    const [courses, roleRes] = await Promise.all([
                        getAllCoursesWithPurchaseStatus(user.email),
                        fetch(`/api/user-role?email=${encodeURIComponent(user.email)}`).then(res => res.json())
                    ]);
                    setCourses(courses);
                    setUserRole(roleRes.role);
                } else {
                    const data = await getAllCourses();
                    setCourses(data);
                }
            } catch (error) {
                console.error("Error loading courses:", error);
            } finally {
                setLoading(false);
            }
        };

        initializeCourses();
    }, [isLoading, isAuthenticated, user?.email]);

    const handleAddToCart = (id: number, title: string) => {
        let toastTitle = '';
        let toastDescription = '';

        const cartRaw = localStorage.getItem("cart");
        const cartArr: number[] = cartRaw ? JSON.parse(cartRaw) : [];

        const existing = cartArr.includes(id);

        if (existing) {
            toastTitle = "Already in the cart.";
            toastDescription = `${title} is already in your cart.`;
        } else {
            cartArr.push(id);
            localStorage.setItem("cart", JSON.stringify(cartArr));

            toastTitle = "Added to the cart.";
            toastDescription = `${title} has been added to your cart.`;

            toast(toastTitle, {
                description: toastDescription,
                action: {
                    label: "Undo",
                    onClick: () => {
                        const updatedCart = cartArr.filter((item) => item !== id);
                        localStorage.setItem("cart", JSON.stringify(updatedCart));
                        toast("Removed from cart", {
                            description: `${title} has been removed from your cart.`,
                        });
                    },
                },
            });
            return;
        }
        toast(toastTitle, {
            description: toastDescription,
        });
    };


    return (
        <div className="w-full max-w-6xl mx-auto px-4 mb-12 text-black">
            <div className="flex flex-col justify-center items-center my-12">
                <h1 className="text-5xl font-semibold">Courses</h1>
                <span className="text-center my-6">
                    Explore UTIP’s professional training programs designed for interpreters and translators. Our courses combine practical knowledge, industry insights, and real-world scenarios to help you thrive in the language services field.
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-center items-center">
                {loading
                    ? Array.from({ length: 5 }).map((_, i) => (
                        <CourseCardSkeleton key={i} />
                    ))
                    : courses.map((course) => (
                        <CourseCard
                            key={course.id}
                            id={course.id}
                            title={course.title}
                            shortDescription={course.shortDescription}
                            buttonText="Add to Cart"
                            price={course.price}
                            isPurchased={course?.isPurchased}
                            imageSrc={course.imageUrl}
                            userRole={userRole}
                            handleAddToCart={handleAddToCart}
                        />
                    ))}
            </div>
        </div>
    );
}