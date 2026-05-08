'use client';

import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { QuizPlayer } from '@/widgets/quiz-player/ui/QuizPlayer';
import { useSessionStore } from '@/entities/session/model/store';
import axiosInstance from '@/shared/api/axios-instance';

export default function JoinQuizPage() {
  const { data: session } = useSession();
  const router = useParams();
  const navigate = useRouter();
  const { setSessionCode } = useSessionStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function joinSession() {
      if (!session?.backendAccessToken) return;

      try {
        await axiosInstance.get(`/sessions/join/${router.code}`, {
          headers: { Authorization: `Bearer ${session.backendAccessToken}` },
        });
        setSessionCode(router.code as string);
      } catch {
        setError('Неверный код комнаты или сессия не найдена');
      } finally {
        setLoading(false);
      }
    }
    joinSession();
  }, [session, router.code, setSessionCode]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-slate-400">Подключение...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <div className="text-red-400">{error}</div>
        <button
          onClick={() => navigate.push('/join')}
          className="text-purple-400 hover:text-purple-300"
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  return <QuizPlayer />;
}
