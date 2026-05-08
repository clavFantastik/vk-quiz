export type { Quiz } from '@/entities/quiz/model/types';

export interface QuizFormProps {
  mode?: 'create' | 'edit';
  quizId?: string;
  quiz?: import('@/entities/quiz/model/types').Quiz;
  onSuccess?: (quiz: import('@/entities/quiz/model/types').Quiz) => void;
}

export interface QuizCardProps {
  quiz: import('@/entities/quiz/model/types').Quiz;
  onDeleted?: () => void;
}
