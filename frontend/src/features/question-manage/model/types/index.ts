export type { Question, Answer, QuestionType, AnswerType } from '@/entities/quiz/model/types';

export interface QuestionFormProps {
  quizId: string;
  question?: import('@/entities/quiz/model/types').Question;
  questionCount: number;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export interface QuestionImageFieldProps {
  onError: (message: string) => void;
}

export interface QuestionAnswersFieldProps {
  answerType: import('@/entities/quiz/model/types').AnswerType;
}
