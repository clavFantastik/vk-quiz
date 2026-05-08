'use client';

import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/shared/ui/button';
import { Textarea } from '@/shared/ui/textarea';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/shared/ui/dialog';
import { Question } from '@/entities/quiz/model/types';
import { questionWithAnswersSchema, QuestionWithAnswersFormData } from '../model/schemas';
import { createQuestion, updateQuestion, upsertAnswers } from '../model/api';
import { cn } from '@/shared/lib/utils';
import { QuestionFormProps } from '../model/types';
import { QuestionImageField } from './QuestionImageField';
import { QuestionAnswersField } from './QuestionAnswersField';

export function QuestionForm({
  quizId,
  question,
  questionCount,
  open,
  onClose,
  onSaved,
}: QuestionFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const methods = useForm<QuestionWithAnswersFormData>({
    resolver: zodResolver(questionWithAnswersSchema),
    defaultValues: {
      type: question?.type || 'TEXT',
      answerType: question?.answerType || 'SINGLE',
      text: question?.text || '',
      imageUrl: question?.imageUrl || '',
      timeLimit: question?.timeLimit || 30,
      points: question?.points || 100,
      order: question?.order ?? questionCount,
      answers: question?.answers?.length
        ? question.answers.map((a) => ({ id: a.id, text: a.text, isCorrect: a.isCorrect ?? false }))
        : [
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
          ],
    },
  });

  const { register, handleSubmit, watch, setValue, formState: { errors } } = methods;
  const questionType = watch('type');
  const answerType = watch('answerType');

  const onSubmit = async (data: QuestionWithAnswersFormData) => {
    setIsLoading(true);
    setError(null);
    try {
      let savedQuestion: Question;
      const { answers, ...questionData } = data;
      if (question) {
        savedQuestion = await updateQuestion(quizId, question.id, questionData);
      } else {
        savedQuestion = await createQuestion(quizId, questionData);
      }
      await upsertAnswers(
        quizId,
        savedQuestion.id,
        answers.map((a) => ({ id: a.id, text: a.text, isCorrect: a.isCorrect }))
      );
      onSaved();
      onClose();
    } catch {
      setError('Не удалось сохранить вопрос. Попробуйте снова.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {question ? 'Редактирование вопроса' : 'Добавить вопрос'}
          </DialogTitle>
        </DialogHeader>

        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Тип вопроса</Label>
                <div className="flex rounded-md overflow-hidden border">
                  {(['TEXT', 'IMAGE'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setValue('type', t)}
                      className={cn(
                        'flex-1 py-2 text-sm font-medium transition-colors',
                        questionType === t
                          ? 'bg-purple-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      )}
                    >
                      {t === 'TEXT' ? 'Текст' : 'Картинка'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Тип ответов</Label>
                <div className="flex rounded-md overflow-hidden border">
                  {(['SINGLE', 'MULTIPLE'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setValue('answerType', t)}
                      className={cn(
                        'flex-1 py-2 text-sm font-medium transition-colors',
                        answerType === t
                          ? 'bg-purple-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      )}
                    >
                      {t === 'SINGLE' ? 'Один' : 'Несколько'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="text">
                Текст вопроса <span className="text-red-500">*</span>
              </Label>
              <Textarea id="text" placeholder="Введите текст вопроса..." rows={3} {...register('text')} />
              {errors.text && <p className="text-sm text-red-500">{errors.text.message}</p>}
            </div>

            {questionType === 'IMAGE' && (
              <div className="space-y-2">
                <Label>Изображение вопроса</Label>
                <QuestionImageField onError={setError} />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="timeLimit">Время (секунды)</Label>
                <Input
                  id="timeLimit"
                  type="number"
                  min={5}
                  max={120}
                  {...register('timeLimit', { valueAsNumber: true })}
                />
                {errors.timeLimit && <p className="text-sm text-red-500">{errors.timeLimit.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="points">Очки</Label>
                <Input
                  id="points"
                  type="number"
                  min={10}
                  max={1000}
                  step={10}
                  {...register('points', { valueAsNumber: true })}
                />
                {errors.points && <p className="text-sm text-red-500">{errors.points.message}</p>}
              </div>
            </div>

            <QuestionAnswersField answerType={answerType} />

            {error && (
              <div className="rounded-md bg-red-50 border border-red-200 p-3">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Отмена
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                {isLoading ? 'Сохранение...' : question ? 'Обновить' : 'Добавить'}
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
