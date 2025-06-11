'use client';

import { getAllCourses } from "@/db/queries/courses";
import { Course } from "@/db/schema";
import { useEffect, useState } from "react";
import AddCourse from "@/components/sections/AddCourseSection";
import { IoClose } from "react-icons/io5";
import ConfirmDeleteCourse from "./ConfirmDeleteCourse";
import AdminCourseListSkeleton from "./AdminCourseListSkeleton";

export default function AdminCourseList() {
    const [courses, setCourses] = useState<Course[] | null>(null);
    const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
    const [courseToView, setCourseToView] = useState<number | null>(null);
    const [courseToDelete, setCourseToDelete] = useState<number | null>(null);
    const [openAddModal, setOpenAddModal] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const getCourses = async () => {
            const courses = await getAllCourses();

            setCourses(courses);
            setIsLoading(false);
        }
        getCourses();
    }, [])

    const applyCourseChange = async () => {
        const updatedCourses = await getAllCourses();
        setCourses(updatedCourses);
    };

    const handleCourseView = (courseId: number) => {
        setCourseToView(courseId);
    }

    const handleCourseDelete = (courseId: number) => {
        setCourseToDelete(courseId);
    }

    const handleClosePopup = () => {
        setCourseToView(null);
        setOpenAddModal(false);
        setCourseToDelete(null);
    }

    const handleCourseAdd = () => {
        setOpenAddModal(true);
    }

    return (
        <div className="text-black">
            <h1 className="text-2xl font-bold mb-4">Courses Management</h1>

            {courseToView && (
                <div className="fixed inset-0 flex items-end md:items-center justify-center z-20 overflow-y-auto">
                    <div
                        className="absolute inset-0 bg-black opacity-50"
                        onClick={handleClosePopup}
                    ></div>
                    <div className="z-30 bg-white rounded-t-lg md:rounded-lg w-full md:mx-8 max-h-[90vh] overflow-hidden relative">
                        <button
                            onClick={handleClosePopup}
                            className="absolute top-3 right-4 z-50"
                        >
                            <IoClose size={23} />
                        </button>
                        <div className="overflow-y-auto max-h-[calc(90vh-90px)]">
                            <AddCourse
                                handleCloseAddCourse={handleClosePopup}
                                applyCourseChange={applyCourseChange}
                                courseId={courseToView}
                            />
                        </div>
                    </div>
                </div>
            )}

            {openAddModal && (
                <div className="fixed inset-0 flex items-end md:items-center justify-center z-20 overflow-y-auto">
                    <div
                        className="absolute inset-0 bg-black opacity-50"
                        onClick={handleClosePopup}
                    ></div>
                    <div className="z-30 bg-white rounded-t-lg md:rounded-lg w-full md:mx-8 max-h-[90vh] overflow-hidden relative">
                        <button
                            onClick={handleClosePopup}
                            className="absolute top-3 right-4 z-50"
                        >
                            <IoClose size={23} />
                        </button>
                        <div className="overflow-y-auto max-h-[calc(90vh-90px)]">
                            <AddCourse
                                handleCloseAddCourse={handleClosePopup}
                                applyCourseChange={applyCourseChange}
                            />
                        </div>
                    </div>
                </div>
            )}

            {courseToDelete && (
                <div className="fixed inset-0 flex items-end md:items-center justify-center z-20 overflow-y-auto">
                    <div
                        className="absolute inset-0 bg-black opacity-50"
                        onClick={handleClosePopup}
                    ></div>
                    <div className="z-30 bg-white rounded-t-lg md:rounded-lg w-full md:mx-8 max-h-[90vh] overflow-hidden relative">
                        <button
                            onClick={handleClosePopup}
                            className="absolute top-3 right-4 z-50"
                        >
                            <IoClose size={23} />
                        </button>
                        <div className="overflow-yk-auto max-h-[calc(90vh-90px)]">
                            <ConfirmDeleteCourse
                                courseId={courseToDelete}
                                handleClosePopup={handleClosePopup}
                                applyCourseChange={applyCourseChange}
                            />
                        </div>
                    </div>
                </div>
            )}

            {isLoading ? (
                <AdminCourseListSkeleton />
            ) : (
                <div className="border border-gray-300 bg-white rounded-sm shadow-sm mb-6">
                    <div className="flex justify-end px-4 py-3 bg-gray-100 rounded-t-sm">
                        <div className="inline-flex rounded-md overflow-hidden border border-gray-200 bg-white shadow-sm">
                            <button
                                onClick={handleCourseAdd}
                                className="px-4 py-3 text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 hover:text-black"
                            >
                                ＋ New Section
                            </button>
                        </div>
                    </div>

                    {courses?.map((course: Course) => (
                        <div
                            key={course.id}
                            className="relative border-t-2 border-gray-200"
                        >
                            <div className="flex justify-between px-2 py-3 hover:bg-gray-50">
                                <div className="flex items-start space-x-3 overflow-hidden">
                                    <div className="p-2 rounded-md flex-shrink-0">
                                        <img
                                            src={course.imageUrl}
                                            alt={`${course.title} image`}
                                            className="w-14 h-14 object-cover rounded"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-black line-clamp-1 break-words">{course.title}</div>
                                        <div className="text-sm text-gray-500 line-clamp-2 break-words">{course.shortDescription}</div>
                                    </div>
                                </div>

                                <div className="flex flex-col items-end space-y-1 sm:flex-row sm:items-center sm:space-x-2 sm:space-y-0 ml-2 flex-shrink-0">
                                    <button
                                        onClick={() => handleCourseView(course.id)}
                                        className="border border-gray-300 text-sm px-2 py-1 rounded-md hover:bg-gray-100"
                                    >
                                        View
                                    </button>
                                    <button
                                        onClick={() =>
                                            setMenuOpenId(menuOpenId === course.id ? null : course.id)
                                        }
                                        className="text-gray-500 hover:text-gray-800 px-2 relative"
                                    >
                                        ⋯
                                    </button>
                                </div>
                            </div>

                            {menuOpenId === course.id && (
                                <div className="absolute right-4 top-14 z-10 bg-white border border-gray-300 rounded shadow-md w-32">
                                    <button
                                        onClick={() => {
                                            handleCourseDelete(course.id);
                                            setMenuOpenId(null);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                                    >
                                        Delete
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>

    );
}