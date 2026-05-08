'use client';

import { useHostSocket } from '@/features/session-host/model/use-host-socket';
import { useSessionStore } from '@/entities/session/model/store';
import { QuizHostPanelProps } from '../model/types';
import { HostWaitingPhase } from './HostWaitingPhase';
import { HostQuestionPhase } from './HostQuestionPhase';
import { HostResultsPhase } from './HostResultsPhase';
import { HostFinishedPhase } from './HostFinishedPhase';

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-purple-950 p-6">
    {children}
  </div>
);

export function QuizHostPanel({ quiz }: QuizHostPanelProps) {
  const sessionId = useSessionStore((s) => s.sessionId);
  const phase = useSessionStore((s) => s.phase);
  const participants = useSessionStore((s) => s.participants);
  const currentQuestion = useSessionStore((s) => s.currentQuestion);
  const currentQuestionIndex = useSessionStore((s) => s.currentQuestionIndex);
  const totalQuestions = useSessionStore((s) => s.totalQuestions);
  const leaderboard = useSessionStore((s) => s.leaderboard);
  const liveLeaderboard = useSessionStore((s) => s.liveLeaderboard);
  const scores = useSessionStore((s) => s.scores);
  const correctAnswerIds = useSessionStore((s) => s.correctAnswerIds);
  const answeredCount = useSessionStore((s) => s.answeredCount);
  const roomCode = useSessionStore((s) => s.sessionCode);
  const nextIn = useSessionStore((s) => s.nextIn);

  const { startSession, endSession } = useHostSocket(sessionId);

  const displayLeaderboard = liveLeaderboard.length > 0 ? liveLeaderboard : [];

  if (phase === 'waiting') {
    return (
      <Wrapper>
        <HostWaitingPhase
          title={quiz.title}
          questionsCount={quiz.questions?.length ?? 0}
          participants={participants}
          roomCode={roomCode}
          onStart={startSession}
        />
      </Wrapper>
    );
  }

  if (phase === 'question' && currentQuestion) {
    return (
      <Wrapper>
        <HostQuestionPhase
          quizQuestionsCount={quiz.questions?.length ?? 0}
          currentQuestion={currentQuestion}
          currentQuestionIndex={currentQuestionIndex}
          totalQuestions={totalQuestions}
          answeredCount={answeredCount}
          participants={participants}
          displayLeaderboard={displayLeaderboard}
          onEnd={endSession}
        />
      </Wrapper>
    );
  }

  if (phase === 'results') {
    return (
      <Wrapper>
        <HostResultsPhase
          currentQuestion={currentQuestion}
          correctAnswerIds={correctAnswerIds}
          scores={scores}
          participants={participants}
          nextIn={nextIn}
          onEnd={endSession}
        />
      </Wrapper>
    );
  }

  if (phase === 'finished') {
    return (
      <Wrapper>
        <HostFinishedPhase leaderboard={leaderboard} />
      </Wrapper>
    );
  }

  return null;
}
