'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Quiz } from '@/entities/quiz/model/types';
import { quizSchema, QuizFormData } from '../model/schemas';
import { createQuiz, updateQuiz } from '../model/api';
import { QuestionList } from '@/features/question-manage/ui/QuestionList';
import axiosInstance from '@/shared/api/axios-instance';
import { BookOpen, Tag, AlignLeft, CheckCircle2 } from 'lucide-react';

interface QuizFormProps {
  mode?: 'create' | 'edit';
  quizId?: string;
  quiz?: Quiz;
  onSuccess?: (quiz: Quiz) => void;
}

export function QuizForm({ mode = 'create', quizId, quiz, onSuccess }: QuizFormProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(mode === 'edit');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | undefined>(quiz);
  const [questions, setQuestions] = useState<any[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<QuizFormData>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      title: '',
      description: '',
      category: '',
    },
  });

  useEffect(() => {
    async function loadQuiz() {
      if (mode === 'edit' && quizId && session?.backendAccessToken) {
        try {
          const res = await axiosInstance.get(`/quizzes/${quizId}`, {
            headers: { Authorization: `Bearer ${session.backendAccessToken}` },
          });
          const loaded: Quiz = res.data.data;
          setCurrentQuiz(loaded);
          setQuestions(loaded.questions || []);
          reset({
            title: loaded.title || '',
            description: loaded.description || '',
            category: loaded.category || '',
          });
        } catch {
          setError('Не удалось загрузить викторину');
        } finally {
          setIsInitialLoading(false);
        }
      }
    }
    loadQuiz();
  }, [mode, quizId, session, reset]);

  const loadQuestions = async () => {
    if (quizId && session?.backendAccessToken) {
      const res = await axiosInstance.get(`/quizzes/${quizId}/questions`, {
        headers: { Authorization: `Bearer ${session.backendAccessToken}` },
      });
      setQuestions(res.data.data || []);
    }
  };

  const onSubmit = async (data: QuizFormData) => {
    setIsLoading(true);
    setError(null);
    setSaved(false);

    try {
      if (!session?.backendAccessToken) {
        setError('Ошибка авторизации. Попробуйте войти заново.');
        return;
      }

      if (mode === 'edit' && quizId) {
        await updateQuiz(quizId, data, session.backendAccessToken);
        reset(data);
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      } else {
        const result = await createQuiz(data, session.backendAccessToken);
        if (onSuccess) {
          onSuccess(result);
        } else {
          router.push(`/quizzes/${result.id}/edit`);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Не удалось сохранить. Попробуйте снова.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isInitialLoading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin border-[3px]" />
          <span>Загрузка викторины...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b bg-gradient-to-r from-purple-50 to-pink-50">
          <h2 className="text-xl font-bold text-slate-800">
            {mode === 'edit' ? 'Редактирование викторины' : 'Новая викторина'}
          </h2>
          {mode === 'edit' && currentQuiz && (
            <p className="text-sm text-slate-500 mt-0.5">
              {questions.length} вопр{questions.length === 1 ? 'ос' : questions.length >= 2 && questions.length <= 4 ? 'оса' : 'осов'}
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="title" className="flex items-center gap-1.5 text-sm font-medium">
              <BookOpen className="w-4 h-4 text-purple-500" />
              Название <span className="text-red-500">*</span>
            </Label>
            <Input
              id="title"
              placeholder="Введите название викторины"
              className="text-base"
              {...register('title')}
            />
            {errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="flex items-center gap-1.5 text-sm font-medium">
              <AlignLeft className="w-4 h-4 text-purple-500" />
              Описание
            </Label>
            <Input
              id="description"
              placeholder="Краткое описание викторины"
              {...register('description')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category" className="flex items-center gap-1.5 text-sm font-medium">
              <Tag className="w-4 h-4 text-purple-500" />
              Категория
            </Label>
            <Input
              id="category"
              placeholder="Например: Наука, История, Спорт"
              {...register('category')}
            />
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {saved && (
            <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <p className="text-sm text-green-700 font-medium">Сохранено!</p>
            </div>
          )}

          <div className="flex items-center gap-3 pt-1">
            <Button
              type="submit"
              disabled={isLoading || (mode === 'edit' && !isDirty && !saved)}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {isLoading
                ? 'Сохранение...'
                : mode === 'edit'
                ? 'Сохранить изменения'
                : 'Создать викторину'}
            </Button>
            {mode === 'edit' && isDirty && !isLoading && (
              <p className="text-xs text-amber-600">Есть несохранённые изменения</p>
            )}
          </div>
        </form>
      </div>

      {mode === 'edit' && quizId && (
        <QuestionList quizId={quizId} questions={questions} onChange={loadQuestions} />
      )}
    </div>
  );
}
