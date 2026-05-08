import { getServerSession } from 'next-auth';
import { authOptions } from '@/shared/config/auth-options';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/shared/ui/button';
import { Plus } from 'lucide-react';
import { QuizCard } from '@/features/quiz-manage/ui/QuizCard';

async function getMyQuizzes(token: string) {
  const res = await fetch(`${process.env.BACKEND_URL}/quizzes/my`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    return [];
  }

  const data = await res.json();
  return data.data;
}

export default async function QuizzesPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'ORGANIZER') {
    redirect('/dashboard');
  }

  const quizzes = await getMyQuizzes(session.backendAccessToken);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Мои Викторины</h1>
          <p className="text-muted-foreground">Создавайте и управляйте викторинами</p>
        </div>
        <Link href="/quizzes/create">
          <Button className="bg-purple-600 hover:bg-purple-700 text-white">
            <Plus className="w-4 h-4 mr-2" />
            Создать
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {quizzes.map((quiz: any) => (
          <QuizCard key={quiz.id} quiz={quiz} />
        ))}
      </div>

      {quizzes.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border shadow-sm">
          <p className="text-muted-foreground mb-4">Викторин пока нет. Создайте первую!</p>
          <Link href="/quizzes/create">
            <Button className="bg-purple-600 hover:bg-purple-700 text-white">Создать викторину</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
