'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Progress } from '@/shared/ui/progress';
import { Users, Clock, CheckCircle, Maximize2 } from 'lucide-react';
import { usePlayerSocket } from '@/features/session-join/model/use-player-socket';
import { useSessionStore } from '@/entities/session/model/store';
import { AVATAR_COLORS, ANSWER_COLORS } from '@/shared/constants/quiz';
import { IMAGE_BASE_URL } from '@/shared/config/api';
import { ImageLightbox } from '@/shared/ui/image-lightbox';

function PlayerTimerBar() {
  const timer = useSessionStore((s) => s.timer);
  const totalTime = useSessionStore((s) => s.totalTime);
  const questionOrder = useSessionStore((s) => s.currentQuestion?.order ?? 0);

  const timeLimit = totalTime || 30;
  const timeProgress = (timer / timeLimit) * 100;
  const isUrgent = timer <= 5;
  const isWarning = timer <= 10 && timer > 5;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-slate-400 text-sm font-medium">
          Вопрос {questionOrder + 1}
        </span>
        <div
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full border font-mono font-bold text-base transition-colors
            ${isUrgent
              ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse'
              : isWarning
              ? 'bg-yellow-500/20 border-yellow-500 text-yellow-400'
              : 'bg-purple-500/20 border-purple-500/50 text-purple-300'
            }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span className="min-w-[2ch] text-center">{timer}</span>с
        </div>
      </div>
      <Progress value={timeProgress} className="h-1.5 bg-slate-700" />
    </div>
  );
}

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

  const [countdown, setCountdown] = useState<number | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  useEffect(() => {
    if (phase === 'results' && nextIn !== null) {
      setCountdown(nextIn);
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(interval);
            requestNextQuestion();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setCountdown(null);
    }
  }, [phase, nextIn]);

  if (phase === 'waiting') {
    return (
      <Wrapper>
        <div className="flex flex-col items-center justify-center min-h-[54vh] gap-8">
          <div className="text-center space-y-3">
            <span className="inline-flex items-center gap-2 bg-green-500/20 text-green-400 border border-green-500/30 px-4 py-1.5 rounded-full text-sm font-medium">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              Вы в лобби
            </span>
            {quizTitle && (
              <h2 className="text-3xl font-bold text-white mt-2">{quizTitle}</h2>
            )}
            <p className="text-slate-400 text-sm">Ожидайте — организатор скоро начнёт</p>
          </div>

          {participants.length > 0 && (
            <div className="w-full max-w-md bg-slate-800/60 border border-slate-700 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-white font-medium">
                  <Users className="w-4 h-4 text-purple-400" />
                  Участники
                </div>
                <span className="text-slate-400 text-sm bg-slate-700 px-2.5 py-0.5 rounded-full">
                  {participants.length}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {participants.map((p, i) => (
                  <div key={p.id} className="flex items-center gap-2.5 bg-slate-700/60 rounded-xl p-2.5">
                    <div
                      className={`w-8 h-8 rounded-full bg-gradient-to-br ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center text-white font-bold text-sm shrink-0`}
                    >
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-white text-sm truncate">{p.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2.5 text-slate-500">
            <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">Ждём начала...</span>
          </div>
        </div>
      </Wrapper>
    );
  }

  if (phase === 'question' && currentQuestion) {
    return (
      <Wrapper>
        <div className="space-y-5">
          <PlayerTimerBar />

          <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6">
            {currentQuestion.imageUrl && (
              <div className="relative rounded-xl overflow-hidden mb-4 group">
                <img
                  src={`${IMAGE_BASE_URL}${currentQuestion.imageUrl}`}
                  alt="Вопрос"
                  className="w-full max-h-52 object-contain"
                />
                <button
                  className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => setLightboxSrc(`${IMAGE_BASE_URL}${currentQuestion.imageUrl}`)}
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            )}
            {lightboxSrc && (
              <ImageLightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
            )}
            <p className="text-2xl font-bold text-white text-center leading-snug">
              {currentQuestion.text}
            </p>
          </div>

          {currentQuestion.answerType === 'SINGLE' ? (
            <div className="grid grid-cols-2 gap-3">
              {currentQuestion.answers?.map((answer: any, idx: number) => {
                const color = ANSWER_COLORS[idx % ANSWER_COLORS.length];
                const isSelected = selectedAnswerIds.includes(answer.id);
                return (
                  <button
                    key={answer.id}
                    onClick={() => !hasAnswered && submitAnswer(sessionId!, currentQuestion.id, [answer.id])}
                    disabled={hasAnswered}
                    className={`${color.bg} p-5 rounded-xl text-white font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-lg
                      ${isSelected ? `ring-4 ${color.ring} scale-105` : 'hover:scale-[1.02] active:scale-95'}`}
                  >
                    {answer.text}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {currentQuestion.answers?.map((answer: any, idx: number) => {
                const color = ANSWER_COLORS[idx % ANSWER_COLORS.length];
                const isSelected = selectedAnswerIds.includes(answer.id);
                return (
                  <button
                    key={answer.id}
                    onClick={() => !hasAnswered && toggleAnswer(answer.id)}
                    disabled={hasAnswered}
                    className={`${color.bg} p-4 rounded-xl text-white font-medium text-lg w-full text-left flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-md
                      ${isSelected ? `ring-4 ${color.ring}` : 'hover:opacity-90'}`}
                  >
                    <span
                      className={`w-6 h-6 rounded border-2 border-white/60 shrink-0 flex items-center justify-center transition-colors
                        ${isSelected ? 'bg-white/30' : ''}`}
                    >
                      {isSelected && <span className="w-3 h-3 rounded-sm bg-white" />}
                    </span>
                    {answer.text}
                  </button>
                );
              })}
              <Button
                onClick={() => submitAnswer(sessionId!, currentQuestion.id, selectedAnswerIds)}
                disabled={hasAnswered || selectedAnswerIds.length === 0}
                className="w-full py-6 text-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl shadow-lg"
              >
                {hasAnswered ? 'Ответ отправлен ✓' : 'Отправить ответ'}
              </Button>
            </div>
          )}

          {hasAnswered && (
            <div className="text-center text-slate-400 py-1">
              <div className="inline-flex items-center gap-2 text-sm">
                <div className="w-3.5 h-3.5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                Ожидание результатов...
              </div>
            </div>
          )}
        </div>
      </Wrapper>
    );
  }

  if (phase === 'results') {
    const isCorrect = earnedPoints > 0;

    return (
      <Wrapper>
        <div className="space-y-5">
          <div
            className={`rounded-2xl p-6 text-center border ${
              isCorrect
                ? 'bg-green-500/10 border-green-500/30'
                : 'bg-red-500/10 border-red-500/30'
            }`}
          >
            <div className="text-5xl mb-2">{isCorrect ? '🎉' : '😔'}</div>
            <h3 className={`text-3xl font-bold ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
              {isCorrect ? 'Правильно!' : 'Неправильно'}
            </h3>
            {isCorrect && (
              <p className="text-2xl font-bold text-purple-400 mt-1">+{earnedPoints} очков</p>
            )}
          </div>

          {currentQuestion?.answers && (
            <div>
              <p className="text-slate-400 text-sm mb-3 font-medium">Правильные ответы:</p>
              <div className="grid grid-cols-2 gap-2">
                {currentQuestion.answers.map((answer: any, idx: number) => {
                  const color = ANSWER_COLORS[idx % ANSWER_COLORS.length];
                  const isCorrectAnswer = correctAnswerIds.includes(answer.id);
                  return (
                    <div
                      key={answer.id}
                      className={`${color.bg} p-3 rounded-xl text-white font-medium flex items-center justify-between text-sm
                        ${isCorrectAnswer ? 'ring-2 ring-white shadow-lg' : 'opacity-30'}`}
                    >
                      <span className="truncate">{answer.text}</span>
                      {isCorrectAnswer && <CheckCircle className="w-4 h-4 shrink-0 ml-2" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {(liveLeaderboard.length > 0 || scores.length > 0) && (
            <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-4">
              <p className="text-white font-medium mb-3">Текущий рейтинг</p>
              <div className="space-y-1">
                {(liveLeaderboard.length > 0 ? liveLeaderboard : scores).slice(0, 5).map((entry: any, i) => (
                  <div
                    key={entry.userId}
                    className="flex items-center justify-between py-2 border-b border-slate-700/50 last:border-0"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 text-xs w-5 text-center">#{i + 1}</span>
                      <span className="text-white text-sm">{entry.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {'delta' in entry && entry.delta > 0 && (
                        <span className="text-green-400 text-xs">+{entry.delta}</span>
                      )}
                      <span className="text-purple-400 font-bold text-sm">
                        {'totalScore' in entry ? entry.totalScore : entry.score}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-center">
            {countdown !== null && countdown > 0 && (
              <p className="text-slate-400 text-sm">
                Следующий вопрос через{' '}
                <span className="text-white font-bold text-lg">{countdown}</span> с
              </p>
            )}
            {countdown === 0 && (
              <p className="text-slate-400 text-sm">Загрузка следующего вопроса...</p>
            )}
            {countdown === null && nextIn === null && (
              <p className="text-slate-400 text-sm">Ожидание...</p>
            )}
          </div>
        </div>
      </Wrapper>
    );
  }

  if (phase === 'finished') {
    const displayBoard = liveLeaderboard.length > 0 ? liveLeaderboard : leaderboard;

    return (
      <Wrapper>
        <div className="space-y-5">
          <div className="text-center space-y-1 pt-2">
            <h3 className="text-2xl font-bold text-white">Викторина завершена</h3>
            <p className="text-slate-400 text-sm">Текущий рейтинг</p>
          </div>

          <div className="space-y-2">
            {displayBoard.slice(0, 10).map((entry: any, i: number) => {
              const rank = entry.rank ?? i + 1;
              const isTop3 = rank <= 3;
              const rankBg =
                rank === 1 ? 'bg-yellow-400 text-yellow-900' :
                rank === 2 ? 'bg-slate-300 text-slate-800' :
                'bg-orange-400 text-orange-900';
              const rowBg =
                rank === 1 ? 'bg-yellow-500/10 border-yellow-500/25' :
                rank === 2 ? 'bg-slate-400/10 border-slate-400/20' :
                rank === 3 ? 'bg-orange-500/10 border-orange-400/20' :
                'bg-slate-800/60 border-slate-700/40';
              return (
                <div key={entry.userId} className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${rowBg}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isTop3 ? rankBg : 'bg-slate-600/60 text-slate-400'}`}>
                    {rank}
                  </div>
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center text-white font-bold text-sm shrink-0`}>
                    {entry.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-white font-medium flex-1 truncate">{entry.name}</span>
                  <span className={`font-bold text-base ${isTop3 ? 'text-purple-400' : 'text-slate-400'}`}>
                    {'totalScore' in entry ? entry.totalScore : entry.score}
                  </span>
                </div>
              );
            })}
          </div>

          <Button
            onClick={() => (window.location.href = '/dashboard')}
            className="w-full py-6 text-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl shadow-lg"
          >
            Вернуться в кабинет
          </Button>
        </div>
      </Wrapper>
    );
  }

  return null;
}
