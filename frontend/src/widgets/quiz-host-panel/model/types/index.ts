import { Quiz, Question } from '@/entities/quiz/model/types';
import { Participant, LeaderboardEntry, Score } from '@/entities/session/model/types';

export interface QuizHostPanelProps {
  quiz: Quiz;
}

export interface HostTimerBarProps {
  questionIndex: number;
  totalQuestions: number;
  quizQuestionsCount: number;
  answeredCount: number;
  participantsCount: number;
}

export interface HostWaitingPhaseProps {
  title: string;
  questionsCount: number;
  participants: Participant[];
  roomCode: string | null;
  onStart: () => void;
}

export interface HostQuestionPhaseProps {
  quizQuestionsCount: number;
  currentQuestion: Question;
  currentQuestionIndex: number;
  totalQuestions: number;
  answeredCount: number;
  participants: Participant[];
  displayLeaderboard: LeaderboardEntry[];
  onEnd: () => void;
}

export interface HostResultsPhaseProps {
  currentQuestion: Question | null;
  correctAnswerIds: string[];
  scores: Score[];
  participants: Participant[];
  nextIn: number | null;
  onEnd: () => void;
}

export interface HostFinishedPhaseProps {
  leaderboard: LeaderboardEntry[];
}
