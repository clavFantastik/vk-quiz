'use client';

import { usePlayerSocket } from '@/features/session-join/model/use-player-socket';
import { useSessionStore } from '@/entities/session/model/store';
import { PlayerWaitingPhase } from './PlayerWaitingPhase';
import { PlayerQuestionPhase } from './PlayerQuestionPhase';
import { PlayerResultsPhase } from './PlayerResultsPhase';
import { PlayerFinishedPhase } from './PlayerFinishedPhase';

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-purple-950 p-6 min-h-[60vh]">
    {children}
  </div>
);

export function QuizPlayer() {
  const sessionId = useSessionStore((s) => s.sessionId);
  const sessionCode = useSessionStore((s) => s.sessionCode);
  const phase = useSessionStore((s) => s.phase);
  const currentQuestion = useSessionStore((s) => s.currentQuestion);
  const hasAnswered = useSessionStore((s) => s.hasAnswered);
  const earnedPoints = useSessionStore((s) => s.earnedPoints);
  const correctAnswerIds = useSessionStore((s) => s.correctAnswerIds);
  const scores = useSessionStore((s) => s.scores);
  const leaderboard = useSessionStore((s) => s.leaderboard);
  const liveLeaderboard = useSessionStore((s) => s.liveLeaderboard);
  const nextIn = useSessionStore((s) => s.nextIn);
  const quizTitle = useSessionStore((s) => s.quizTitle);
  const participants = useSessionStore((s) => s.participants);

  const { submitAnswer, toggleAnswer, selectedAnswerIds, requestNextQuestion } = usePlayerSocket(sessionCode);

  if (phase === 'waiting') {
    return (
      <Wrapper>
        <PlayerWaitingPhase quizTitle={quizTitle} participants={participants} />
      </Wrapper>
    );
  }

  if (phase === 'question' && currentQuestion) {
    return (
      <Wrapper>
        <PlayerQuestionPhase
          sessionId={sessionId}
          currentQuestion={currentQuestion}
          hasAnswered={hasAnswered}
          submitAnswer={submitAnswer}
          toggleAnswer={toggleAnswer}
          selectedAnswerIds={selectedAnswerIds}
        />
      </Wrapper>
    );
  }

  if (phase === 'results') {
    return (
      <Wrapper>
        <PlayerResultsPhase
          earnedPoints={earnedPoints}
          currentQuestion={currentQuestion}
          correctAnswerIds={correctAnswerIds}
          scores={scores}
          liveLeaderboard={liveLeaderboard}
          nextIn={nextIn}
          requestNextQuestion={requestNextQuestion}
        />
      </Wrapper>
    );
  }

  if (phase === 'finished') {
    return (
      <Wrapper>
        <PlayerFinishedPhase liveLeaderboard={liveLeaderboard} leaderboard={leaderboard} />
      </Wrapper>
    );
  }

  return null;
}
