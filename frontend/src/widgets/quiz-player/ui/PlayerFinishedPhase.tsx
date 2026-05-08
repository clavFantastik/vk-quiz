import { Button } from '@/shared/ui/button';
import { AVATAR_COLORS } from '@/shared/constants/quiz';
import { PlayerFinishedPhaseProps } from '../model/types';

export function PlayerFinishedPhase({ liveLeaderboard, leaderboard }: PlayerFinishedPhaseProps) {
  const displayBoard = liveLeaderboard.length > 0 ? liveLeaderboard : leaderboard;

  return (
    <div className="space-y-5">
      <div className="text-center space-y-1 pt-2">
        <h3 className="text-2xl font-bold text-white">Викторина завершена</h3>
        <p className="text-slate-400 text-sm">Текущий рейтинг</p>
      </div>

      <div className="space-y-2">
        {displayBoard.slice(0, 10).map((entry, i) => {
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
                {'totalScore' in entry ? entry.totalScore : (entry as { score: number }).score}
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
  );
}
