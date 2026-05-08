'use client';

import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { StopCircle, Maximize2 } from 'lucide-react';
import { AVATAR_COLORS, ANSWER_COLORS } from '@/shared/constants/quiz';
import { IMAGE_BASE_URL } from '@/shared/config/api';
import { ImageLightbox } from '@/shared/ui/image-lightbox';
import { HostTimerBar } from './HostTimerBar';
import { HostQuestionPhaseProps } from '../model/types';

export function HostQuestionPhase({
  quizQuestionsCount,
  currentQuestion,
  currentQuestionIndex,
  totalQuestions,
  answeredCount,
  participants,
  displayLeaderboard,
  onEnd,
}: HostQuestionPhaseProps) {
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <HostTimerBar
        questionIndex={currentQuestionIndex}
        totalQuestions={totalQuestions}
        quizQuestionsCount={quizQuestionsCount}
        answeredCount={answeredCount}
        participantsCount={participants.length}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 space-y-4">
          {currentQuestion.imageUrl && (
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
            {currentQuestion.text}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {currentQuestion.answers?.map((answer, idx) => (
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
        <Button onClick={onEnd} variant="destructive" size="sm" className="rounded-lg">
          <StopCircle className="w-4 h-4 mr-1.5" />
          Завершить сессию
        </Button>
      </div>
    </div>
  );
}
