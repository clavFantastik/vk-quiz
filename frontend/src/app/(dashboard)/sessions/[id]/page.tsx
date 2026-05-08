import { getServerSession } from 'next-auth';
import { authOptions } from '@/shared/config/auth-options';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Trophy, ArrowLeft, Calendar, Users } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { AVATAR_COLORS } from '@/shared/constants/quiz';

async function getSession(id: string, token: string) {
  try {
    const res = await fetch(`${process.env.BACKEND_URL}/sessions/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function SessionLeaderboardPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/login');

  const data = await getSession(params.id, session.backendAccessToken);
  if (!data || data.status !== 'FINISHED') redirect('/dashboard');

  const date = new Date(data.finishedAt || data.createdAt).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="gap-1.5 text-slate-600">
            <ArrowLeft className="w-4 h-4" />
            Назад
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm p-6 space-y-1">
        <h1 className="text-2xl font-bold text-slate-900">{data.quiz.title}</h1>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {date}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="w-4 h-4" />
            {data.participants.length} участников
          </span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm p-6">
        <div className="flex items-center gap-2 mb-5">
          <Trophy className="w-5 h-5 text-yellow-500" />
          <h2 className="text-lg font-bold">Итоговый рейтинг</h2>
        </div>
        <div className="space-y-2">
          {data.participants.map((p: any, i: number) => {
            const rank = i + 1;
            const isTop3 = rank <= 3;
            const rankBg =
              rank === 1 ? 'bg-yellow-400 text-yellow-900' :
              rank === 2 ? 'bg-slate-300 text-slate-700' :
              'bg-orange-400 text-orange-900';
            const rowBg =
              rank === 1 ? 'bg-yellow-50 border-yellow-200' :
              rank === 2 ? 'bg-slate-50 border-slate-200' :
              rank === 3 ? 'bg-orange-50 border-orange-200' :
              'bg-slate-50 border-slate-100';
            return (
              <div key={p.id} className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${rowBg}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isTop3 ? rankBg : 'bg-slate-200 text-slate-500'}`}>
                  {rank}
                </div>
                <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center text-white font-bold text-sm shrink-0`}>
                  {p.user.name.charAt(0).toUpperCase()}
                </div>
                <span className="font-medium text-slate-800 flex-1 truncate">{p.user.name}</span>
                <span className={`font-bold text-base ${isTop3 ? 'text-purple-600' : 'text-slate-500'}`}>
                  {p.totalScore}
                </span>
              </div>
            );
          })}
          {data.participants.length === 0 && (
            <p className="text-center text-slate-400 py-8">Нет участников</p>
          )}
        </div>
      </div>
    </div>
  );
}
