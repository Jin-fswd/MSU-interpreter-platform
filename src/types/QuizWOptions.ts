import { QuizQuestions } from "@/db/schema";

export type QuizWithOptions = QuizQuestions & {
  options: {
    id: number;
    question_id: number;
    option_text: string;
    is_correct: number;
    question_imgUrl?: string | null;
  }[];
};
