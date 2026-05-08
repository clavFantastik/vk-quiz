'use client';

import { useFormContext, useFieldArray } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { cn } from '@/shared/lib/utils';
import { QuestionWithAnswersFormData } from '../model/schemas';
import { QuestionAnswersFieldProps } from '../model/types';

export function QuestionAnswersField({ answerType }: QuestionAnswersFieldProps) {
  const { register, control, watch, setValue, formState: { errors } } = useFormContext<QuestionWithAnswersFormData>();
  const { fields, append, remove } = useFieldArray({ control, name: 'answers' });

  const handleCorrectChange = (index: number, checked: boolean) => {
    if (answerType === 'SINGLE') {
      fields.forEach((_, i) => {
        setValue(`answers.${i}.isCorrect`, i === index);
      });
    } else {
      setValue(`answers.${index}.isCorrect`, checked);
    }
  };

  return (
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
              isCorrect ? 'border-green-500 bg-green-50' : 'border-slate-200 bg-slate-50'
            )}
          >
            <button
              type="button"
              onClick={() => handleCorrectChange(index, !isCorrect)}
              className={cn(
                'flex-shrink-0 w-5 h-5 border-2 transition-colors flex items-center justify-center',
                answerType === 'SINGLE' ? 'rounded-full' : 'rounded',
                isCorrect ? 'border-green-500 bg-green-500' : 'border-slate-300 bg-transparent'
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
  );
}
