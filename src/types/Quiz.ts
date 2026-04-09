export type Quiz = {
  id?: string;
  title?: string;
  order?: number;
  questions: {
    id?: string;
    title: string;
    question_type: "multiple_choice" | "short_answer";
    options: {
      id: string;
      text: string;
      isCorrect: boolean;
      imgUrl: string;
    }[];
  }[];
};
