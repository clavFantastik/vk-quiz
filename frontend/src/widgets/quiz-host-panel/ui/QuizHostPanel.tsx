'use client';

import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Progress } from '@/shared/ui/progress';
import { QRCodeSVG } from 'qrcode.react';
import { StopCircle, Users, Play, Clock, CheckCircle, Maximize2 } from 'lucide-react';
import { useHostSocket } from '@/features/session-host/model/use-host-socket';
import { useSessionStore } from '@/entities/session/model/store';
import { AVATAR_COLORS, ANSWER_COLORS } from '@/shared/constants/quiz';
import { IMAGE_BASE_URL } from '@/shared/config/api';
import { ImageLightbox } from '@/shared/ui/image-lightbox';

function HostTimerBar({
  questionIndex,
  totalQuestions,
  quizQuestionsCount,
  answeredCount,
  participantsCount,
}: {
  questionIndex: number;
  totalQuestions: number;
  quizQuestionsCount: number;
  answeredCount: number;
  participantsCount: number;
}) {
  const timer = useSessionStore((s) => s.timer);
  const totalTime = useSessionStore((s) => s.totalTime);

  const timeLimit = totalTime || 30;
  const timeProgress = (timer / timeLimit) * 100;
  const isUrgent = timer <= 5;
  const isWarning = timer <= 10 && timer > 5;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-slate-400 text-sm font-medium bg-slate-800/60 border border-slate-700 px-3 py-1.5 rounded-full">
          Вопрос {questionIndex + 1} / {totalQuestions || quizQuestionsCount}
        </span>
        <div className="flex items-center gap-4">
          <span className="text-slate-400 text-sm">
            {answeredCount} / {participantsCount} ответили
          </span>
          <div
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full border font-mono font-bold text-lg transition-colors
              ${isUrgent
                ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse'
                : isWarning
                ? 'bg-yellow-500/20 border-yellow-500 text-yellow-400'
                : 'bg-purple-500/20 border-purple-500/50 text-purple-300'
              }`}
          >
            <Clock className="w-4 h-4" />
            <span className="min-w-[2ch] text-center">{timer}</span>с
          </div>
        </div>
      </div>
      <Progress value={timeProgress} className="h-1.5 bg-slate-700" />
    </div>
  );
}

const HostWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-purple-950 p-6">
    {children}
  </div>
);

export function QuizHostPanel({ quiz }: { quiz: any }) {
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
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const displayLeaderboard = liveLeaderboard.length > 0 ? liveLeaderboard : [];

  if (phase === 'waiting') {
    return (
      <HostWrapper>
        <div className="max-w-2xl mx-auto space-y-6 py-4">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-white">{quiz.title}</h2>
            <p className="text-slate-400">Ожидание участников...</p>
          </div>

          <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 text-center space-y-3">
            <p className="text-slate-400 text-sm">Код комнаты</p>
            <p className="text-6xl font-mono font-bold text-purple-400 tracking-widest">{roomCode || '...'}</p>
            <p className="text-slate-500 text-xs">Попросите участников перейти на сайт и ввести этот код</p>
          </div>

          <div className="flex justify-center">
            <div className="bg-white p-4 rounded-2xl shadow-lg">
              <QRCodeSVG
                value={`${typeof window !== 'undefined' ? window.location.origin : ''}/join/${roomCode || ''}`}
                size={160}
              />
            </div>
          </div>

          {participants.length > 0 ? (
            <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-white font-medium">
                  <Users className="w-4 h-4 text-purple-400" />
                  Участники
                </div>
                <span className="text-slate-400 text-sm bg-slate-700 px-2.5 py-0.5 rounded-full">
                  {participants.length}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {participants.map((p: any, i) => (
                  <div key={p.userId || p.id} className="flex items-center gap-2 bg-slate-700/60 rounded-xl p-2.5">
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
          ) : (
            <div className="text-center text-slate-500 py-4">
              <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">Пока никто не присоединился</p>
            </div>
          )}

          <Button
            onClick={startSession}
            disabled={participants.length === 0}
            className="w-full py-6 text-lg bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl shadow-lg disabled:opacity-50"
          >
            <Play className="w-5 h-5 mr-2" />
            {participants.length === 0 ? 'Ожидание участников...' : 'Начать викторину'}
          </Button>
        </div>
      </HostWrapper>
    );
  }

  if (phase === 'question') {
    return (
      <HostWrapper>
        <div className="space-y-5">
          <HostTimerBar
            questionIndex={currentQuestionIndex}
            totalQuestions={totalQuestions}
            quizQuestionsCount={quiz.questions?.length ?? 0}
            answeredCount={answeredCount}
            participantsCount={participants.length}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 space-y-4">
              {currentQuestion?.imageUrl && (
                <div className="relative rounded-xl overflow-hidden group">
                  <img
                    src={`${IMAGE_BASE_URL}${currentQuestion.imageUrl}`}
                    alt="Вопрос"
                    className="w-full max-h-40 object-contain"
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
              <p className="text-xl font-bold text-white text-center leading-snug">
                {currentQuestion?.text}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {currentQuestion?.answers?.map((answer: any, idx: number) => (
                  <div
                    key={answer.id}
                    className={`${ANSWER_COLORS[idx % ANSWER_COLORS.length].plain} p-3 rounded-xl text-white font-medium text-center text-sm`}
                  >
                    {answer.text}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5">
              <h3 className="text-white font-medium mb-4">Текущий рейтинг</h3>
              {displayLeaderboard.length === 0 ? (
                <div className="text-center text-slate-500 py-10">
                  <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <p className="text-sm">Ждём первых ответов...</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {displayLeaderboard.slice(0, 8).map((entry, i) => (
                    <div
                      key={entry.userId}
                      className="flex items-center justify-between p-2.5 bg-slate-700/60 rounded-xl"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 text-xs w-5 text-center">#{entry.rank}</span>
                        <div
                          className={`w-7 h-7 rounded-full bg-gradient-to-br ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center text-white font-bold text-xs`}
                        >
                          {entry.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-white text-sm">{entry.name}</span>
                      </div>
                      <span className="text-purple-400 font-bold text-sm">{entry.totalScore}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={endSession} variant="destructive" size="sm" className="rounded-lg">
              <StopCircle className="w-4 h-4 mr-1.5" />
              Завершить сессию
            </Button>
          </div>
        </div>
      </HostWrapper>
    );
  }

  if (phase === 'results') {
    return (
      <HostWrapper>
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white">Результаты вопроса</h3>
            {nextIn !== null && (
              <span className="bg-blue-600/20 text-blue-400 border border-blue-500/30 px-4 py-1.5 rounded-full text-sm font-medium">
                Следующий через {nextIn}с
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 space-y-4">
              <h4 className="text-white font-medium">Правильные ответы</h4>
              <div className="grid grid-cols-2 gap-2">
                {currentQuestion?.answers?.map((answer: any, idx: number) => {
                  const isCorrect = correctAnswerIds.includes(answer.id);
                  return (
                    <div
                      key={answer.id}
                      className={`${ANSWER_COLORS[idx % ANSWER_COLORS.length].plain} p-3 rounded-xl text-white font-medium flex items-center justify-between text-sm
                        ${isCorrect ? 'ring-2 ring-white shadow-lg' : 'opacity-30'}`}
                    >
                      <span className="truncate">{answer.text}</span>
                      {isCorrect && <CheckCircle className="w-4 h-4 shrink-0 ml-1" />}
                    </div>
                  );
                })}
              </div>
              <p className="text-slate-400 text-sm text-center">
                {scores.length} из {participants.length} ответили
              </p>
            </div>

            <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5">
              <h4 className="text-white font-medium mb-4">Очки за вопрос</h4>
              {scores.length === 0 ? (
                <p className="text-slate-500 text-center py-6 text-sm">Никто не ответил</p>
              ) : (
                <div className="space-y-2">
                  {scores.slice(0, 8).map((score: any, i) => (
                    <div
                      key={score.userId}
                      className="flex items-center justify-between p-2.5 bg-slate-700/60 rounded-xl"
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-7 h-7 rounded-full bg-gradient-to-br ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center text-white font-bold text-xs`}
                        >
                          {score.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-white text-sm">{score.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {score.delta > 0 && (
                          <span className="text-green-400 text-xs">+{score.delta}</span>
                        )}
                        <span className="text-purple-400 font-bold text-sm">{score.score}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={endSession} variant="destructive" size="sm" className="rounded-lg">
              <StopCircle className="w-4 h-4 mr-1.5" />
              Завершить сессию
            </Button>
          </div>
        </div>
      </HostWrapper>
    );
  }

  if (phase === 'finished') {
    return (
      <HostWrapper>
        <div className="max-w-lg mx-auto space-y-5 py-4">
          <div className="text-center space-y-1">
            <h3 className="text-2xl font-bold text-white">Итоговые результаты</h3>
            <p className="text-slate-400 text-sm">Викторина завершена</p>
          </div>

          <div className="space-y-2">
            {leaderboard.slice(0, 10).map((entry: any, i: number) => {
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
                    {entry.totalScore}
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
      </HostWrapper>
    );
  }

  return null;
}
