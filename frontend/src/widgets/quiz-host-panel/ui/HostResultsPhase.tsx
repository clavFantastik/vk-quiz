import { Button } from '@/shared/ui/button';
import { StopCircle, CheckCircle } from 'lucide-react';
import { AVATAR_COLORS, ANSWER_COLORS } from '@/shared/constants/quiz';
import { HostResultsPhaseProps } from '../model/types';

export function HostResultsPhase({
  currentQuestion,
  correctAnswerIds,
  scores,
  participants,
  nextIn,
  onEnd,
}: HostResultsPhaseProps) {
  return (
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
            {currentQuestion?.answers?.map((answer, idx) => {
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
              {scores.slice(0, 8).map((score, i) => (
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
        <Button onClick={onEnd} variant="destructive" size="sm" className="rounded-lg">
          <StopCircle className="w-4 h-4 mr-1.5" />
          Завершить сессию
        </Button>
      </div>
    </div>
  );
}
