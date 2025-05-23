export type Quiz = {
  id: string;
  title: string;
  question_type: "multiple_choice" | "short_answer";
  questions: {
    id: string;
    question: string;
    options: {
      id: string;
      text: string;
      isCorrect: boolean;
      imgUrl: string;
    }[];
  }[];
};
