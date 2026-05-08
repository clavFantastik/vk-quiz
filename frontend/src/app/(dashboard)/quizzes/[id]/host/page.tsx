'use client';

import { useSession } from 'next-auth/react';
import { useParams, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { QuizHostPanel } from '@/widgets/quiz-host-panel/ui/QuizHostPanel';
import { useSessionStore } from '@/entities/session/model/store';

export default function HostQuizPage() {
  const { data: session, status } = useSession();
  const params = useParams();
  const searchParams = useSearchParams();
  const { setSessionId, setSessionCode } = useSessionStore();
  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const sessionId = searchParams.get('sessionId');
  const quizId = params.id as string;

  useEffect(() => {
    if (status === 'loading') return;

    async function loadSessionData() {
      if (!session?.backendAccessToken || !sessionId) return;

      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost/api';
        const res = await fetch(`${API_URL}/sessions/${sessionId}`, {
          headers: { Authorization: `Bearer ${session.backendAccessToken}` },
        });

        if (!res.ok) throw new Error();

        const data = await res.json();
        setSessionId(data.data.id);
        if (data.data.code) {
          setSessionCode(data.data.code);
        }
      } catch {
        setError('Не удалось загрузить сессию');
      }
    }
    loadSessionData();
  }, [sessionId, session, status, setSessionId, setSessionCode]);

  useEffect(() => {
    if (status === 'loading') return;

    async function loadQuiz() {
      if (!session?.backendAccessToken) {
        setError('Необходима авторизация');
        setLoading(false);
        return;
      }

      setError(null);

      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost/api';
        const res = await fetch(`${API_URL}/quizzes/${quizId}`, {
          headers: { Authorization: `Bearer ${session.backendAccessToken}` },
        });

        if (!res.ok) throw new Error();

        const data = await res.json();
        setQuiz(data.data);
      } catch {
        setError('Не удалось загрузить викторину');
      } finally {
        setLoading(false);
      }
    }
    loadQuiz();
  }, [quizId, session, status]);

  if (status === 'loading' || loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin border-[3px]" />
          <span>Загрузка...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-muted-foreground">Викторина не найдена</div>
      </div>
    );
  }

  return <QuizHostPanel quiz={quiz} />;
}
