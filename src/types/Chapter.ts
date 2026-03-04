import { Quiz } from "./Quiz";

export type Chapter = {
  title: string;
  pass_score?: number;
  lessons: {
    id?: string;
    title: string;
    videoUrl: string;
    order?: number;
  }[];
  quizzes: Quiz[];
};
