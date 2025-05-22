export type Chapter = {
  title: string;
  lessons: {
    id: string;
    title: string;
    videoUrl: string;
  }[];
  quizzes: {
    id: string;
    title: string;
  }[];
};
