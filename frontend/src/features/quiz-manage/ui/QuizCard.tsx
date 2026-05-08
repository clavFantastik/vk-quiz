'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Edit, Trash2, Play, HelpCircle, BarChart2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card';
import { QuizBadge } from '@/entities/quiz/ui/QuizBadge';
import { Quiz } from '@/entities/quiz/model/types';
import { deleteQuiz } from '../model/api';
import { createSession } from '@/features/session-host/model/api';

interface QuizCardProps {
  quiz: Quiz;
  onDeleted?: () => void;
}

export function QuizCard({ quiz, onDeleted }: QuizCardProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Удалить эту викторину? Действие необратимо.')) return;
    if (!session?.backendAccessToken) {
      alert('Ошибка авторизации');
      return;
    }
    setIsDeleting(true);
    try {
      await deleteQuiz(quiz.id, session.backendAccessToken);
      onDeleted?.();
    } catch {
      alert('Не удалось удалить викторину');
    } finally {
      setIsDeleting(false);
    }
  };

  const activeSession = quiz.sessions?.[0] ?? null;

  const handleStart = async () => {
    if (!session?.backendAccessToken) {
      alert('Authentication error');
      return;
    }

    if (activeSession) {
      router.push(`/quizzes/${quiz.id}/host?sessionId=${activeSession.id}`);
      return;
    }

    setIsStarting(true);
    try {
      const data = await createSession(quiz.id, session.backendAccessToken);
      router.push(`/quizzes/${quiz.id}/host?sessionId=${data.id}`);
    } catch (err: any) {
      alert('Не удалось создать сессию: ' + err.message);
      setIsStarting(false);
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg leading-tight">{quiz.title}</CardTitle>
          <QuizBadge category={quiz.category} />
        </div>
        {quiz.description && (
          <p className="text-sm text-muted-foreground mt-1">{quiz.description}</p>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <HelpCircle className="h-4 w-4 text-primary" />
            {(quiz._count?.questions ?? quiz.questions?.length ?? 0)} вопр{[2, 3, 4].includes((quiz._count?.questions ?? quiz.questions?.length ?? 0) % 10) && ![12, 13, 14].includes((quiz._count?.questions ?? quiz.questions?.length ?? 0) % 100) ? 'оса' : 'осов'}
          </span>
          <span className="flex items-center gap-1.5">
            <BarChart2 className="h-4 w-4 text-primary" />
            {quiz._count?.sessions ?? 0} сесс{quiz._count?.sessions === 1 ? 'ия' : [2, 3, 4].includes(quiz._count?.sessions % 10) && ![12, 13, 14].includes(quiz._count?.sessions % 100) ? 'ии' : 'ий'}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Создано {format(new Date(quiz.createdAt), 'dd MMM yyyy', { locale: ru })}
        </p>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <Button
          size="sm"
          onClick={handleStart}
          disabled={isStarting}
          className={`${activeSession ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'} text-white gap-1.5`}
        >
          <Play className="h-3.5 w-3.5" />
          {isStarting ? 'Запуск...' : activeSession ? 'Продолжить' : 'Начать'}
        </Button>
        <Link href={`/quizzes/${quiz.id}/edit`}>
          <Button size="sm" variant="outline" className="gap-1.5">
            <Edit className="h-3.5 w-3.5" />
            Редакт.
          </Button>
        </Link>
        <Button
          size="sm"
          variant="destructive"
          onClick={handleDelete}
          disabled={isDeleting}
          className="gap-1.5"
        >
          <Trash2 className="h-3.5 w-3.5" />
          {isDeleting ? 'Удаление...' : 'Удалить'}
        </Button>
      </CardFooter>
    </Card>
  );
}
