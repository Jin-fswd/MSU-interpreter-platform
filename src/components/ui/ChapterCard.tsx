'use client';

import { Input } from "./input";
import { Button } from "./button";
import { Chapter } from "@/types/Chapter";
import { Quiz } from "@/types/Quiz";
import { IoClose } from "react-icons/io5";

interface ChapterCardProps {
    chapters: Chapter[];
    setChapters: React.Dispatch<React.SetStateAction<Chapter[]>>;
    FormComponent: (props: {
        chapter: Chapter;
        index: number;
        updateChapter: (updated: Chapter) => void;
    }) => React.JSX.Element;
}


export default function ChapterCard({
    chapters,
    setChapters,
    FormComponent,
}: ChapterCardProps) {
    const addEmptyChapter = () => {
        const newChapter: Chapter | Quiz = {
            title: "",
            lessons: [],
            quizzes: [],
        };
        setChapters((prev) => [...prev, newChapter]);
    };

    const updateChapter = (index: number, updated: Chapter) => {
        const copy = [...chapters];
        copy[index] = updated;
        setChapters(copy);
    };

    const closeChapter = (index: number) => {
        setChapters((prev) => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="w-full rounded-lg text-black">
            {chapters.map((chapter, index) => (
                <form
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
                            <label
                                htmlFor={`chapterTitle-${index}`}
                                className="text-xl font-semibold"
                            >
                                Chapter Title
                            </label>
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
                        </div>
                    </div>

                    <FormComponent
                        chapter={chapter}
                        index={index}
                        updateChapter={(updated) => updateChapter(index, updated)}
                    />
                </form>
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
