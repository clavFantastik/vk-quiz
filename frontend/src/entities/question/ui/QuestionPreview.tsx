import { useState } from 'react';
import { Badge } from '@/shared/ui/badge';
import { Clock, Star, Maximize2 } from 'lucide-react';
import { Question } from '@/entities/quiz/model/types';
import { IMAGE_BASE_URL } from '@/shared/config/api';
import { ImageLightbox } from '@/shared/ui/image-lightbox';

interface QuestionPreviewProps {
  question: Question;
  index: number;
}

export function QuestionPreview({ question, index }: QuestionPreviewProps) {
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  return (
    <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-800/50 border border-slate-700">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm">
        {index + 1}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-white truncate">{question.text}</p>
        {question.imageUrl && (
          <div className="mt-2 relative w-32 h-20 rounded overflow-hidden group">
            <img
              src={`${IMAGE_BASE_URL}${question.imageUrl}`}
              alt="Изображение вопроса"
              className="w-full h-full object-contain"
            />
            <button
              className="absolute bottom-1 right-1 p-1 rounded bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => setLightboxSrc(`${IMAGE_BASE_URL}${question.imageUrl}`)}
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>
        )}
        {lightboxSrc && (
          <ImageLightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
        )}
        <div className="flex items-center gap-3 mt-2">
          <Badge variant="outline" className="text-xs">
            {question.answerType === 'SINGLE' ? 'Один ответ' : 'Несколько ответов'}
          </Badge>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {question.timeLimit}с
          </span>
          <span className="flex items-center gap-1 text-xs text-yellow-400">
            <Star className="h-3 w-3" />
            {question.points} очк
          </span>
        </div>
        {question.answers && question.answers.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {question.answers.map((answer) => (
              <span
                key={answer.id}
                className={`text-xs px-2 py-0.5 rounded-full ${
                  answer.isCorrect
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-slate-700 text-slate-400'
                }`}
              >
                {answer.text}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
