export type QuestionType = 'TEXT' | 'IMAGE';
export type AnswerType = 'SINGLE' | 'MULTIPLE';

export interface Answer {
  id: string;
  questionId: string;
  text: string;
  isCorrect?: boolean;
}

export interface Question {
  id: string;
  quizId: string;
  type: QuestionType;
  answerType: AnswerType;
  text: string;
  imageUrl?: string;
  order: number;
  timeLimit: number;
  points: number;
  answers?: Answer[];
}

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  category?: string;
  organizerId: string;
  createdAt: string;
  questions?: Question[];
  _count?: { questions: number; sessions: number };
  sessions?: { id: string; status: string }[];
}
