'use client';

import { useEffect, useCallback, useState } from 'react';
import { useSession } from 'next-auth/react';
import { connectSocket, disconnectSocket } from '@/shared/api/socket-instance';
import { useSessionStore } from '@/entities/session/model/store';

export function usePlayerSocket(code: string | null) {
  const { data: session } = useSession();
  const {
    setRoomState,
    addParticipant,
    setCurrentQuestion,
    setTimer,
    setTotalTime,
    setPhase,
    setLeaderboard,
    setLiveLeaderboard,
    setScores,
    setHasAnswered,
    setEarnedPoints,
  } = useSessionStore();
  const [selectedAnswerIds, setSelectedAnswerIds] = useState<string[]>([]);

  useEffect(() => {
    if (!session?.backendAccessToken || !code) return;

    const socket = connectSocket(session.backendAccessToken);

    const joinRoom = () => socket.emit('join-room', { code });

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
      setSelectedAnswerIds([]);
      setHasAnswered(false);
    });

    socket.on('timer-tick', ({ remaining }) => {
      setTimer(remaining);
    });

    socket.on('question-ended', (data) => {
      const { currentQuestionIndex, phase } = useSessionStore.getState();
      if (phase === 'results') return;
      if (data.questionIndex !== undefined && data.questionIndex !== currentQuestionIndex) return;
      setScores(data.scores, data.correctAnswerIds, data.nextIn ?? null);
      setPhase('results');
    });

    socket.on('participant-answered', (data) => {
      if (data.liveLeaderboard) setLiveLeaderboard(data.liveLeaderboard);
    });

    socket.on('session-ended', (data) => {
      setLeaderboard(data.leaderboard);
      setLiveLeaderboard(data.leaderboard);
      setPhase('finished');
    });

    socket.on('answer-received', (data) => {
      setEarnedPoints(data.earnedPoints);
      setHasAnswered(true);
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
      socket.off('answer-received');
      socket.off('error');
      disconnectSocket();
    };
  }, [session?.backendAccessToken, code]);

  const submitAnswer = useCallback(
    (sessionId: string, questionId: string, answerIds: string[]) => {
      if (!session?.backendAccessToken || answerIds.length === 0) return;
      const socket = connectSocket(session.backendAccessToken);
      socket.emit('submit-answer', { code, questionId, answerIds });
      setSelectedAnswerIds(answerIds);
    },
    [session, code]
  );

  const toggleAnswer = useCallback((answerId: string) => {
    setSelectedAnswerIds((prev) =>
      prev.includes(answerId) ? prev.filter((id) => id !== answerId) : [...prev, answerId]
    );
  }, []);

  const requestNextQuestion = useCallback(() => {
    if (!session?.backendAccessToken || !code) return;
    const socket = connectSocket(session.backendAccessToken);
    const { currentQuestionIndex } = useSessionStore.getState();
    socket.emit('next-question', { code, fromIndex: currentQuestionIndex });
  }, [session, code]);

  return { submitAnswer, toggleAnswer, selectedAnswerIds, requestNextQuestion };
}
