'use client';

import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Maximize2 } from 'lucide-react';
import { ANSWER_COLORS } from '@/shared/constants/quiz';
import { IMAGE_BASE_URL } from '@/shared/config/api';
import { ImageLightbox } from '@/shared/ui/image-lightbox';
import { PlayerTimerBar } from './PlayerTimerBar';
import { PlayerQuestionPhaseProps } from '../model/types';

export function PlayerQuestionPhase({
  sessionId,
  currentQuestion,
  hasAnswered,
  submitAnswer,
  toggleAnswer,
  selectedAnswerIds,
}: PlayerQuestionPhaseProps) {
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  return (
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
          {currentQuestion.answers?.map((answer, idx) => {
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
          {currentQuestion.answers?.map((answer, idx) => {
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
  );
}
