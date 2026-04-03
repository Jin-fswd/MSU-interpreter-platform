import { Chapter } from "@/types/Chapter";
import ChapterCard from "../ui/ChapterCard";
import IntegratedForm from "./IntegratedForm";

interface IntegratedFormSectionProps {
  chapters: Chapter[];
  setChapters: React.Dispatch<React.SetStateAction<Chapter[]>>;
}

export default function IntegratedFormSection({
  chapters,
  setChapters,
}: IntegratedFormSectionProps) {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 mb-12">
      <div className="flex flex-col gap-12 w-full h-full py-8 rounded-lg bg-white items-center justify-center text-black">
        <h1 className="font-semibold text-3xl md:text-4xl text-center">
          Create Integrated Course
        </h1>
        <p className="text-lg text-gray-600 text-center max-w-2xl">
          Create courses with videos and quizzes in any order. Drag and drop to
          arrange the content as you like.
        </p>
        <p className="text-sm text-amber-700 text-center max-w-3xl">
          On courses with active learners, keep existing items and reorder them
          instead of deleting and recreating them. Removing tracked lessons,
          quizzes, or quiz questions can invalidate learner progress.
        </p>
        <ChapterCard
          chapters={chapters}
          setChapters={setChapters}
          FormComponent={IntegratedForm}
        />
      </div>
    </div>
  );
}
