import { Card } from '@/shared/ui/card';
import { AVATAR_COLORS } from '@/shared/constants/quiz';
import { LeaderboardEntry } from '@/entities/session/model/types';

interface LeaderboardProps {
  leaderboard: LeaderboardEntry[];
}

export function Leaderboard({ leaderboard }: LeaderboardProps) {
  return (
    <Card className="p-6 bg-slate-800 border-slate-700">
      <h3 className="text-xl font-bold text-white mb-4">Лидерборд</h3>
      <div className="space-y-2">
        {leaderboard.map((entry, i) => {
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
    </Card>
  );
}
