import { Chapter, Lesson } from "@/db/schema";

export type ChapterWithContent = Chapter & {
  lessons: Lesson[];
  quizzes: {
    id: number;
    duration: number;
    order: number | null;
  }[];
};
