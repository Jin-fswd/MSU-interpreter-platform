import { Course } from "@/db/schema";
import { useEffect, useState } from "react";
import { getCourseById } from "@/db/queries/courses";

interface props {
    courseId: number;
    handleClosePopup: () => void;
    applyCourseChange: () => void;
}


export default function ConfirmDeleteCourse({ courseId, handleClosePopup, applyCourseChange }: props) {
    const [course, setCourse] = useState<Course | null>(null);
    const [isLaoding, setIsLoading] = useState(false);

    useEffect(() => {
        const fetchCourse = async () => {
            const course = await getCourseById(courseId);
            setCourse(course[0]);
        }
        fetchCourse();
    }, [courseId])

    const handleDeleteCourse = async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/courses/delete", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ courseId }),
            });

            if (res.ok) {
                applyCourseChange();
                setIsLoading(false);
                handleClosePopup();
            } else {
                console.error("Failed to delete course");
                setIsLoading(false);
                handleClosePopup();
            }
        } catch (error) {
            console.error("Error deleting course:", error);
            setIsLoading(false);
            handleClosePopup();
        }
    }

    return (
        <div className="flex flex-col gap-3 px-8 py-6">
            <div>
                <h2 className="text-2xl font-semibold">
                    Are you sure you want to delete the course &quot;{course?.title}&quot;?
                </h2>
                <p className="text-gray-600 mt-1">
                    This action cannot be undone. Deleting this course will permanently remove all its data.
                </p>
            </div>
            <div className="flex justify-between">
                <button
                    onClick={handleClosePopup}
                    disabled={isLaoding}
                    className={`border-2 border-gray-300 rounded-sm px-4 py-2 text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-colors ${isLaoding ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                >
                    Never mind
                </button>
                <button
                    onClick={handleDeleteCourse}
                    disabled={isLaoding}
                    className={`bg-red-500 text-white rounded-sm px-4 py-2 hover:bg-red-600 transition-colors ${isLaoding ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                >
                    Delete course
                </button>
            </div>
        </div>
    );
}