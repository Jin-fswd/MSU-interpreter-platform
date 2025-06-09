'use client';

import { getAllCourses } from "@/db/queries/courses";
import { Course } from "@/db/schema";
import { useEffect, useState } from "react";
import AddCourse from "@/components/sections/AddCourseSection";
import { IoClose } from "react-icons/io5";
import ConfirmDeleteCourse from "./ConfirmDeleteCourse";

// 작은 delete 팝업 컴포넌트 만들어서 진짜 삭제하기전에 확인하기.

export default function AdminCourseList() {
    const [courses, setCourses] = useState<Course[] | null>(null);
    const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
    const [courseToView, setCourseToView] = useState<number | null>(null);
    const [courseToDelete, setCourseToDelete] = useState<number | null>(null);
    const [openAddModal, setOpenAddModal] = useState(false);

    useEffect(() => {
        const getCourses = async () => {
            const courses = await getAllCourses();

            setCourses(courses);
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
                        <div className="overflow-y-auto max-h-[calc(90vh-90px)]">
                            <ConfirmDeleteCourse
                                courseId={courseToDelete}
                                handleClosePopup={handleClosePopup}
                                applyCourseChange={applyCourseChange}
                            />
                        </div>
                    </div>
                </div>
            )}

            <div className="border border-gray-300 bg-white rounded-md shadow-sm mb-6">
                <div className="flex justify-end px-4 py-3 bg-gray-100 rounded-t-md ">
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
                        <div className="flex items-center justify-between px-2 py-3 hover:bg-gray-50">
                            <div className="flex items-center space-x-3">
                                <div className="p-2 rounded-md">
                                    <img
                                        src={course.imageUrl}
                                        alt={`${course.title} image`}
                                        className="w-10 h-10 object-cover rounded"
                                    />
                                </div>
                                <div>
                                    <div className="font-medium">{course.title}</div>
                                    <div className="text-sm text-gray-500">{course.shortDescription}</div>
                                </div>
                            </div>

                            <div className="flex items-center space-x-2">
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

        </div>
    );
}