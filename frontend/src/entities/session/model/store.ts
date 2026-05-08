import { create } from 'zustand';
import { Question } from '@/entities/quiz/model/types';
import { Phase, Participant, Score, LeaderboardEntry } from './types';

interface SessionState {
  sessionId: string | null;
  sessionCode: string | null;
  phase: Phase;
  participants: Participant[];
  currentQuestion: Question | null;
  currentQuestionIndex: number;
  totalQuestions: number;
  timer: number;
  totalTime: number;
  scores: Score[];
  leaderboard: LeaderboardEntry[];
  liveLeaderboard: LeaderboardEntry[];
  hasAnswered: boolean;
  earnedPoints: number;
  correctAnswerIds: string[];
  quizTitle: string;
  answeredCount: number;
  nextIn: number | null;

  setSessionId: (id: string) => void;
  setSessionCode: (code: string) => void;
  setPhase: (phase: Phase) => void;
  setRoomState: (state: { session: { quiz?: { title: string } }; participants: Participant[] }) => void;
  addParticipant: (user: Participant) => void;
  setCurrentQuestion: (q: Question, index: number, total: number) => void;
  setTimer: (t: number) => void;
  setTotalTime: (t: number) => void;
  setScores: (scores: Score[], correctAnswerIds: string[], nextIn: number | null) => void;
  setLeaderboard: (lb: LeaderboardEntry[]) => void;
  setLiveLeaderboard: (lb: LeaderboardEntry[]) => void;
  setHasAnswered: (v: boolean) => void;
  setEarnedPoints: (p: number) => void;
  setCorrectAnswerIds: (ids: string[]) => void;
  setAnsweredCount: (count: number) => void;
  reset: () => void;
}

const initialState = {
  sessionId: null,
  sessionCode: null,
  phase: 'idle' as Phase,
  participants: [],
  currentQuestion: null,
  currentQuestionIndex: 0,
  totalQuestions: 0,
  timer: 0,
  totalTime: 0,
  scores: [],
  leaderboard: [],
  liveLeaderboard: [],
  hasAnswered: false,
  earnedPoints: 0,
  correctAnswerIds: [],
  quizTitle: '',
  answeredCount: 0,
  nextIn: null,
};

export const useSessionStore = create<SessionState>((set) => ({
  ...initialState,

  setSessionId: (id) => set({ sessionId: id }),
  setSessionCode: (code) => set({ sessionCode: code }),
  setPhase: (phase) => set({ phase }),
  setRoomState: (data) =>
    set({
      participants: data.participants || [],
      quizTitle: data.session?.quiz?.title || '',
    }),
  addParticipant: (user) =>
    set((s) => ({ participants: [...s.participants, user] })),
  setCurrentQuestion: (q, index, total) =>
    set({
      currentQuestion: q,
      currentQuestionIndex: index,
      totalQuestions: total,
      hasAnswered: false,
      correctAnswerIds: [],
      answeredCount: 0,
      nextIn: null,
    }),
  setTimer: (t) => set({ timer: t }),
  setTotalTime: (t) => set({ totalTime: t }),
  setScores: (scores, correctAnswerIds, nextIn) => set({ scores, correctAnswerIds, nextIn }),
  setLeaderboard: (leaderboard) => set({ leaderboard }),
  setLiveLeaderboard: (liveLeaderboard) => set({ liveLeaderboard }),
  setHasAnswered: (v) => set({ hasAnswered: v }),
  setEarnedPoints: (p) => set({ earnedPoints: p }),
  setCorrectAnswerIds: (ids) => set({ correctAnswerIds: ids }),
  setAnsweredCount: (count) => set({ answeredCount: count }),
  reset: () => set(initialState),
}));
