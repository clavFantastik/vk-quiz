import { Users } from 'lucide-react';
import { AVATAR_COLORS } from '@/shared/constants/quiz';
import { PlayerWaitingPhaseProps } from '../model/types';

export function PlayerWaitingPhase({ quizTitle, participants }: PlayerWaitingPhaseProps) {
  return (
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
  );
}
