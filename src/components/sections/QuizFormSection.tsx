import { Chapter } from "@/types/Chapter";
import ChapterCard from "../ui/ChapterCard";
import QuizForm from "./QuizForm";


interface QuizFormSectionProps {
    chapters: Chapter[];
    setChapters: React.Dispatch<React.SetStateAction<Chapter[]>>;
}


export default function QuizFormSection({
    chapters,
    setChapters,
}: QuizFormSectionProps) {
    return (
        <div className="w-full max-w-6xl mx-auto px-4 mb-12">
            <div className="flex flex-col gap-12 w-full h-full py-8 rounded-lg bg-white items-center justify-center text-black">
                <h1 className="font-semibold text-3xl md:text-4xl text-center">
                    Create Quizzes
                </h1>
                <ChapterCard
                    chapters={chapters}
                    setChapters={setChapters}
                    FormComponent={QuizForm}
                />
            </div>
        </div>
    );
}
