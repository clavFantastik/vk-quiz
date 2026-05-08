export type { Participant, Score, LeaderboardEntry } from '@/entities/session/model/types';

export interface RoomState {
  sessionId: string;
  quizId: string;
  status: 'WAITING' | 'ACTIVE' | 'FINISHED';
  currentQuestionIndex: number;
  currentQuestionStartedAt: number | null;
  participants: Record<string, { name: string; socketId: string; userId: string }>;
}
