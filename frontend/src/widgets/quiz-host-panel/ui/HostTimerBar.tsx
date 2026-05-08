'use client';

import { Clock } from 'lucide-react';
import { Progress } from '@/shared/ui/progress';
import { useSessionStore } from '@/entities/session/model/store';
import { HostTimerBarProps } from '../model/types';

export function HostTimerBar({
  questionIndex,
  totalQuestions,
  quizQuestionsCount,
  answeredCount,
  participantsCount,
}: HostTimerBarProps) {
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
