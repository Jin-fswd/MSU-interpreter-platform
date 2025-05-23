import { Quiz } from "./Quiz";

export type Chapter = {
  title: string;
  lessons: {
    id: string;
    title: string;
    videoUrl: string;
  }[];
  quizzes: Quiz[];
};
