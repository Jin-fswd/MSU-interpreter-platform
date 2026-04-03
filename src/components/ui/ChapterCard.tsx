'use client';

import { Input } from "./input";
import { Button } from "./button";
import { Chapter } from "@/types/Chapter";
import { Quiz } from "@/types/Quiz";
import { IoClose } from "react-icons/io5";
import { useState } from "react";

interface ChapterCardProps {
    chapters: Chapter[];
    setChapters: React.Dispatch<React.SetStateAction<Chapter[]>>;
    FormComponent: (props: {
        chapter: Chapter;
        index: number;
        updateChapter: (updated: Chapter | ((current: Chapter) => Chapter)) => void;
    }) => React.JSX.Element;
}


export default function ChapterCard({
    chapters,
    setChapters,
    FormComponent,
}: ChapterCardProps) {
    const [expandedChapterIndex, setExpandedChapterIndex] = useState<number | null>(0);

    const addEmptyChapter = () => {
        const newChapter: Chapter | Quiz = {
            title: "",
            lessons: [],
            quizzes: [],
        };
        setChapters((prev) => {
            const updated = [...prev, newChapter];
            setExpandedChapterIndex(updated.length - 1);
            return updated;
        });
    };

    const updateChapter = (
        index: number,
        updated: Chapter | ((current: Chapter) => Chapter)
    ) => {
        setChapters((prev) => {
            const copy = [...prev];
            const current = copy[index];
            copy[index] =
                typeof updated === "function"
                    ? (updated as (current: Chapter) => Chapter)(current)
                    : updated;
            return copy;
        });
    };

    const closeChapter = (index: number) => {
        setChapters((prev) => {
            const updated = prev.filter((_, i) => i !== index);
            setExpandedChapterIndex((current) => {
                if (current === null) return updated.length ? 0 : null;
                if (current === index) return updated.length ? Math.max(0, index - 1) : null;
                if (current > index) return current - 1;
                return current;
            });
            return updated;
        });
    };

    return (
        <div className="w-full rounded-lg text-black">
            {chapters.map((chapter, index) => (
                <div
                    key={index}
                    className="relative border border-gray-300 rounded-md shadow-sm flex flex-col my-4 p-6 gap-4 md:gap-6 w-full h-full md:text-2xl"
                >
                    <button
                        type="button"
                        onClick={() => closeChapter(index)}
                        className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
                    >
                        <IoClose size={23} />
                    </button>
                    <div className="flex flex-row gap-2 w-full">
                        <div className="flex flex-col flex-1 gap-2">
                            <div className="flex items-center justify-between gap-3">
                                <label
                                    htmlFor={`chapterTitle-${index}`}
                                    className="text-xl font-semibold"
                                >
                                    Chapter Title
                                </label>
                                <button
                                    type="button"
                                    className="text-sm px-2 py-1 rounded border border-gray-300 hover:bg-gray-100"
                                    onClick={() =>
                                        setExpandedChapterIndex((current) =>
                                            current === index ? null : index
                                        )
                                    }
                                >
                                    {expandedChapterIndex === index ? "Collapse" : "Expand"}
                                </button>
                            </div>
                            <Input
                                id={`chapterTitle-${index}`}
                                name="chapterTitle"
                                type="text"
                                placeholder="Chapter Title"
                                value={chapter.title}
                                onChange={(e) => {
                                    const updated = [...chapters];
                                    updated[index].title = e.target.value;
                                    setChapters(updated);
                                }}
                            />
                            {expandedChapterIndex !== index && (
                                <p className="text-sm text-gray-500">
                                    {chapter.lessons.length} lesson(s), {chapter.quizzes.length} quiz(zes)
                                </p>
                            )}
                        </div>
                    </div>

                    {expandedChapterIndex === index && (
                        <FormComponent
                            chapter={chapter}
                            index={index}
                            updateChapter={(updated) => updateChapter(index, updated)}
                        />
                    )}
                </div>
            ))}

            <Button
                type="button"
                onClick={addEmptyChapter}
                className="bg-[#7a8468] hover:bg-[#5F6A52]"
            >
                + Add Chapter
            </Button>

            <div className="w-full flex justify-end gap-2 mt-6">
                <Button type="submit" className="md:w-60 bg-[#7a8468] hover:bg-[#5F6A52]">
                    Submit
                </Button>
            </div>
        </div>
    );
}
