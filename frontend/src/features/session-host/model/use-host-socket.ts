'use client';

import { useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { connectSocket, disconnectSocket } from '@/shared/api/socket-instance';
import { useSessionStore } from '@/entities/session/model/store';

export function useHostSocket(sessionId: string | null) {
  const { data: session } = useSession();
  const {
    setRoomState,
    addParticipant,
    setCurrentQuestion,
    setTimer,
    setTotalTime,
    setPhase,
    setLeaderboard,
    setScores,
    setSessionCode,
    setAnsweredCount,
    setLiveLeaderboard,
    sessionCode,
  } = useSessionStore();

  useEffect(() => {
    if (!session?.backendAccessToken || !sessionId || !sessionCode) return;

    const socket = connectSocket(session.backendAccessToken);

    const joinRoom = () => socket.emit('join-room', { code: sessionCode });

    if (socket.connected) {
      joinRoom();
    }
    socket.on('connect', joinRoom);

    socket.on('room-state', (data) => {
      setRoomState(data);
      if (data.session.status === 'FINISHED') {
        if (data.leaderboard) setLeaderboard(data.leaderboard);
        setPhase('finished');
      } else if (data.session.status === 'ACTIVE' && data.activeQuestion) {
        const aq = data.activeQuestion;
        setCurrentQuestion(aq.question, aq.index, aq.total);
        setTotalTime(aq.timeLimit);
        setTimer(aq.remainingTime);
        setPhase('question');
      } else {
        setPhase('waiting');
      }
    });

    socket.on('participant-joined', (data) => {
      addParticipant(data);
    });

    socket.on('question-started', (data) => {
      const { currentQuestionIndex, phase } = useSessionStore.getState();
      if ((phase === 'question' || phase === 'results') && data.index <= currentQuestionIndex) return;
      setCurrentQuestion(data.question, data.index, data.total);
      setTotalTime(data.timeLimit);
      setTimer(data.timeLimit);
      setPhase('question');
    });

    socket.on('timer-tick', ({ remaining }) => {
      setTimer(remaining);
    });

    socket.on('participant-answered', (data) => {
      setAnsweredCount(data.answeredCount);
      if (data.liveLeaderboard) setLiveLeaderboard(data.liveLeaderboard);
    });

    socket.on('question-ended', (data) => {
      setScores(data.scores, data.correctAnswerIds, data.nextIn ?? null);
      setPhase('results');
    });

    socket.on('session-ended', (data) => {
      if (useSessionStore.getState().phase === 'finished') return;
      setLeaderboard(data.leaderboard);
      setPhase('finished');
    });

    socket.on('error', () => {});

    return () => {
      socket.off('connect', joinRoom);
      socket.off('room-state');
      socket.off('participant-joined');
      socket.off('question-started');
      socket.off('timer-tick');
      socket.off('participant-answered');
      socket.off('question-ended');
      socket.off('session-ended');
      socket.off('error');
      disconnectSocket();
    };
  }, [session?.backendAccessToken, sessionId, sessionCode]);

  const startSession = useCallback(() => {
    if (!session?.backendAccessToken || !sessionId) return;
    const socket = connectSocket(session.backendAccessToken);
    socket.emit('start-session', { sessionId });
  }, [session, sessionId]);

  const endSession = useCallback(() => {
    if (!session?.backendAccessToken || !sessionId) return;
    const socket = connectSocket(session.backendAccessToken);
    socket.emit('end-session', { sessionId });
  }, [session, sessionId]);

  return { startSession, endSession };
}
