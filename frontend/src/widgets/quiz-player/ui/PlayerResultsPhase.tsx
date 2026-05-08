'use client';

import { useState, useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import { ANSWER_COLORS } from '@/shared/constants/quiz';
import { PlayerResultsPhaseProps } from '../model/types';

export function PlayerResultsPhase({
  earnedPoints,
  currentQuestion,
  correctAnswerIds,
  scores,
  liveLeaderboard,
  nextIn,
  requestNextQuestion,
}: PlayerResultsPhaseProps) {
  const [countdown, setCountdown] = useState<number | null>(null);
  const isCorrect = earnedPoints > 0;

  useEffect(() => {
    if (nextIn !== null) {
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
  }, [nextIn, requestNextQuestion]);

  return (
    <div className="space-y-5">
      <div
        className={`rounded-2xl p-6 text-center border ${
          isCorrect ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'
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
            {currentQuestion.answers.map((answer, idx) => {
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
            {(liveLeaderboard.length > 0 ? liveLeaderboard : scores).slice(0, 5).map((entry, i) => (
              <div
                key={entry.userId}
                className="flex items-center justify-between py-2 border-b border-slate-700/50 last:border-0"
              >
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 text-xs w-5 text-center">#{i + 1}</span>
                  <span className="text-white text-sm">{entry.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  {'delta' in entry && (entry as { delta?: number }).delta! > 0 && (
                    <span className="text-green-400 text-xs">+{(entry as { delta?: number }).delta}</span>
                  )}
                  <span className="text-purple-400 font-bold text-sm">
                    {'totalScore' in entry ? entry.totalScore : (entry as { score: number }).score}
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
  );
}
