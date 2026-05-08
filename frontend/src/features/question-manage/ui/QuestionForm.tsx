'use client';

import { useState, useRef } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2, Upload, ImageIcon, Maximize2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { ImageLightbox } from '@/shared/ui/image-lightbox';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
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
import { createQuestion, updateQuestion, upsertAnswers, uploadImage } from '../model/api';
import { cn } from '@/shared/lib/utils';
import { IMAGE_BASE_URL } from '@/shared/config/api';

interface QuestionFormProps {
  quizId: string;
  question?: Question;
  questionCount: number;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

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
  const [isUploading, setIsUploading] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<QuestionWithAnswersFormData>({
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

  const { fields, append, remove } = useFieldArray({ control, name: 'answers' });
  const questionType = watch('type');
  const answerType = watch('answerType');
  const imageUrl = watch('imageUrl');

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const url = await uploadImage(file);
      setValue('imageUrl', url);
    } catch {
      setError('Ошибка загрузки изображения');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCorrectChange = (index: number, checked: boolean) => {
    if (answerType === 'SINGLE') {
      fields.forEach((_, i) => {
        setValue(`answers.${i}.isCorrect`, i === index);
      });
    } else {
      setValue(`answers.${index}.isCorrect`, checked);
    }
  };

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
            <Textarea
              id="text"
              placeholder="Введите текст вопроса..."
              rows={3}
              {...register('text')}
            />
            {errors.text && (
              <p className="text-sm text-red-500">{errors.text.message}</p>
            )}
          </div>

          {questionType === 'IMAGE' && (
            <div className="space-y-2">
              <Label>Изображение вопроса</Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <>Загрузка...</>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Загрузить
                    </>
                  )}
                </Button>
                {imageUrl && <span className="text-xs text-green-600">Изображение загружено</span>}
              </div>
              {imageUrl && (
                <div className="relative w-48 h-32 rounded-lg overflow-hidden border group">
                  <img
                    src={`${IMAGE_BASE_URL}${imageUrl}`}
                    alt="Изображение вопроса"
                    className="w-full h-full object-contain"
                  />
                  <button
                    type="button"
                    className="absolute bottom-1.5 right-1.5 p-1.5 rounded-lg bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => setLightboxSrc(`${IMAGE_BASE_URL}${imageUrl}`)}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {lightboxSrc && (
                <ImageLightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
              )}
              {!imageUrl && (
                <div className="w-48 h-32 rounded-lg border border-dashed flex items-center justify-center bg-slate-50">
                  <ImageIcon className="h-8 w-8 text-slate-400" />
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="timeLimit">
                Время (секунды)
              </Label>
              <Input
                id="timeLimit"
                type="number"
                min={5}
                max={120}
                {...register('timeLimit', { valueAsNumber: true })}
              />
              {errors.timeLimit && (
                <p className="text-sm text-red-500">{errors.timeLimit.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="points">
                Очки
              </Label>
              <Input
                id="points"
                type="number"
                min={10}
                max={1000}
                step={10}
                {...register('points', { valueAsNumber: true })}
              />
              {errors.points && (
                <p className="text-sm text-red-500">{errors.points.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>
                Ответы{' '}
                <span className="text-xs text-muted-foreground">
                  ({answerType === 'SINGLE' ? 'выберите один правильный' : 'выберите все правильные'})
                </span>
              </Label>
              {fields.length < 8 && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => append({ text: '', isCorrect: false })}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Добавить
                </Button>
              )}
            </div>
            {fields.map((field, index) => {
              const answerValues = watch('answers');
              const isCorrect = answerValues?.[index]?.isCorrect ?? false;
              return (
                <div
                  key={field.id}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-lg border transition-colors',
                    isCorrect
                      ? 'border-green-500 bg-green-50'
                      : 'border-slate-200 bg-slate-50'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => handleCorrectChange(index, !isCorrect)}
                    className={cn(
                      'flex-shrink-0 w-5 h-5 border-2 transition-colors flex items-center justify-center',
                      answerType === 'SINGLE' ? 'rounded-full' : 'rounded',
                      isCorrect
                        ? 'border-green-500 bg-green-500'
                        : 'border-slate-300 bg-transparent'
                    )}
                  >
                    {isCorrect && (
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </button>
                  <Input
                    placeholder={`Ответ ${index + 1}`}
                    {...register(`answers.${index}.text`)}
                    className="flex-1"
                  />
                  {fields.length > 2 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="flex-shrink-0 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })}
            {errors.answers && (
              <p className="text-sm text-red-500">
                {typeof errors.answers === 'object' && 'message' in errors.answers
                  ? (errors.answers as { message: string }).message
                  : 'Заполните все ответы'}
              </p>
            )}
          </div>

          {error && (
            <div className="rounded-md bg-red-50 border border-red-200 p-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
            >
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
      </DialogContent>
    </Dialog>
  );
}
