import { Quiz } from '@/entities/quiz/model/types';
import { User } from '@/entities/user/model/types';

export type Phase = 'idle' | 'waiting' | 'question' | 'results' | 'finished';

export interface Participant {
  id: string;
  name: string;
}

export interface Score {
  userId: string;
  name: string;
  score: number;
  delta: number;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  totalScore: number;
}

export type SessionStatus = 'WAITING' | 'ACTIVE' | 'FINISHED';

export interface SessionParticipant {
  id: string;
  userId: string;
  totalScore: number;
  user?: User;
}

export interface QuizSession {
  id: string;
  quizId: string;
  code: string;
  status: SessionStatus;
  currentQuestionIndex: number;
  startedAt?: string;
  finishedAt?: string;
  quiz?: Quiz;
  participants?: SessionParticipant[];
}

export interface SessionHistory {
  id: string;
  quizId: string;
  code: string;
  status: SessionStatus;
  startedAt?: string;
  finishedAt?: string;
  quiz?: Quiz;
  totalScore?: number;
}
