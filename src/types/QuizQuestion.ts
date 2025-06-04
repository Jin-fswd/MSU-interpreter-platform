export interface QuizOption {
  id: number;
  question_id: number;
  option_text: string | null;
  question_imgUrl?: string | null;
  is_correct: number;
}

export interface QuizQuestion {
  id: number;
  quiz_id: number;
  question_text: string;
  question_type: "multiple_choice" | "short_answer";
  order: number | null;
  options: QuizOption[];
}
