import { getServerSession } from 'next-auth';
import { authOptions } from '@/shared/config/auth-options';
import { Trophy, TrendingUp, Award, Users } from 'lucide-react';
import Link from 'next/link';

async function getUserHistory(token: string) {
  try {
    const res = await fetch(`${process.env.BACKEND_URL}/users/me/history`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.data;
  } catch {
    return null;
  }
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const history = await getUserHistory(session.backendAccessToken);

  const participantScores: number[] = history?.asParticipant?.map((p: any) => p.totalScore) ?? [];
  const avgScore = participantScores.length > 0
    ? Math.round(participantScores.reduce((a: number, b: number) => a + b, 0) / participantScores.length)
    : 0;
  const totalParticipants = history?.asOrganizer?.reduce((sum: number, s: any) => sum + (s._count?.participants ?? 0), 0) ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">
          Добро пожаловать, {session.user.name}!
        </h1>
        <p className="text-muted-foreground">
          {session.user.role === 'ORGANIZER' ? 'Управляйте своими викторинами' : 'Ваш путь в мире викторин'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {session.user.role === 'ORGANIZER' ? (
          <>
            <div className="bg-white rounded-xl p-6 border shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Trophy className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Всего сессий</p>
                  <p className="text-2xl font-bold">{history?.asOrganizer?.length ?? 0}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 border shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Завершено сессий</p>
                  <p className="text-2xl font-bold">
                    {history?.asOrganizer?.filter((s: any) => s.status === 'FINISHED').length ?? 0}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 border shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Всего участников</p>
                  <p className="text-2xl font-bold">{totalParticipants}</p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white rounded-xl p-6 border shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Trophy className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Сыграно викторин</p>
                  <p className="text-2xl font-bold">{history?.asParticipant?.length ?? 0}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 border shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <Award className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Лучший результат</p>
                  <p className="text-2xl font-bold">
                    {Math.max(0, ...(participantScores.length ? participantScores : [0]))}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 border shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Средний балл</p>
                  <p className="text-2xl font-bold">{avgScore}</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="bg-white rounded-xl p-6 border shadow-sm">
        <h2 className="text-xl font-bold mb-4">Последняя активность</h2>
        {session.user.role === 'ORGANIZER' ? (
          <div className="space-y-3">
            {history?.asOrganizer?.slice(0, 5).map((s: any) => {
              const inner = (
                <div className={`flex items-center justify-between p-4 rounded-lg transition-colors ${s.status === 'FINISHED' ? 'bg-slate-50 hover:bg-slate-100 cursor-pointer' : 'bg-slate-50'}`}>
                  <div>
                    <p className="font-medium">{s.quiz.title}</p>
                    <p className="text-muted-foreground text-sm">{s._count.participants} участн.</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    s.status === 'FINISHED' ? 'bg-green-100 text-green-700' :
                    s.status === 'ACTIVE' ? 'bg-blue-100 text-blue-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {s.status === 'WAITING' ? 'Ожидание' : s.status === 'ACTIVE' ? 'Активна' : 'Завершена'}
                  </span>
                </div>
              );
              return s.status === 'FINISHED' ? (
                <Link key={s.id} href={`/join/${s.code}`}>{inner}</Link>
              ) : (
                <div key={s.id}>{inner}</div>
              );
            })}
            {(!history?.asOrganizer || history.asOrganizer.length === 0) && (
              <p className="text-muted-foreground text-center py-8">
                Сессий пока нет.{' '}
                <Link href="/quizzes" className="text-purple-600 hover:underline">
                  Создайте первую викторину!
                </Link>
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {history?.asParticipant?.slice(0, 5).map((part: any) => (
              <Link key={part.id} href={`/join/${part.session.code}`}>
                <div className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors">
                  <div>
                    <p className="font-medium">{part.session.quiz.title}</p>
                    <p className="text-muted-foreground text-sm">{new Date(part.joinedAt).toLocaleDateString('ru-RU')}</p>
                  </div>
                  <p className="text-xl font-bold text-purple-600">{part.totalScore} очк</p>
                </div>
              </Link>
            ))}
            {(!history?.asParticipant || history.asParticipant.length === 0) && (
              <p className="text-muted-foreground text-center py-8">
                Сессий пока нет.{' '}
                <Link href="/join" className="text-green-600 hover:underline">
                  Присоединитесь к викторине!
                </Link>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
