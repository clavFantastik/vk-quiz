import { Question } from '@/entities/quiz/model/types';
import { Participant, LeaderboardEntry, Score } from '@/entities/session/model/types';

export interface PlayerWaitingPhaseProps {
  quizTitle: string;
  participants: Participant[];
}

export interface PlayerQuestionPhaseProps {
  sessionId: string | null;
  currentQuestion: Question;
  hasAnswered: boolean;
  submitAnswer: (sessionId: string, questionId: string, answerIds: string[]) => void;
  toggleAnswer: (answerId: string) => void;
  selectedAnswerIds: string[];
}

export interface PlayerResultsPhaseProps {
  earnedPoints: number;
  currentQuestion: Question | null;
  correctAnswerIds: string[];
  scores: Score[];
  liveLeaderboard: LeaderboardEntry[];
  nextIn: number | null;
  requestNextQuestion: () => void;
}

export interface PlayerFinishedPhaseProps {
  liveLeaderboard: LeaderboardEntry[];
  leaderboard: LeaderboardEntry[];
}
