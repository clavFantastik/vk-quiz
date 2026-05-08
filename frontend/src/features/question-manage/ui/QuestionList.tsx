'use client';

import { useState } from 'react';
import { Edit, Trash2, Clock, Star, CheckCircle2, Circle } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Question } from '@/entities/question/model/types';
import { QuestionForm } from './QuestionForm';
import { deleteQuestion } from '../model/api';
import { CARD_COLORS } from '../model/constants';

interface QuestionListProps {
  quizId: string;
  questions: Question[];
  onChange: () => void;
}

export function QuestionList({ quizId, questions, onChange }: QuestionListProps) {
  const [selectedQuestion, setSelectedQuestion] = useState<Question | undefined>();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleAdd = () => {
    setSelectedQuestion(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (question: Question) => {
    setSelectedQuestion(question);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Удалить этот вопрос?')) return;
    setDeletingId(id);
    try {
      await deleteQuestion(quizId, id);
      onChange();
    } catch {
      alert('Не удалось удалить вопрос');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaved = () => {
    setIsFormOpen(false);
    onChange();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold">Вопросы</h3>
          <p className="text-sm text-muted-foreground">{questions.length} вопр{questions.length === 1 ? 'ос' : questions.length >= 2 && questions.length <= 4 ? 'оса' : 'осов'}</p>
        </div>
        <Button onClick={handleAdd} className="bg-purple-600 hover:bg-purple-700 text-white">
          + Добавить вопрос
        </Button>
      </div>

      {questions.length === 0 ? (
        <div
          onClick={handleAdd}
          className="border-2 border-dashed border-purple-300 rounded-xl p-12 text-center cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-all"
        >
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">?</span>
          </div>
          <p className="text-lg font-medium text-slate-700">Нет вопросов</p>
          <p className="text-sm text-slate-500 mt-1">Нажмите, чтобы добавить первый вопрос</p>
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((question, index) => {
            const color = CARD_COLORS[index % CARD_COLORS.length];
            const correctCount = question.answers?.filter((a) => a.isCorrect).length ?? 0;
            const totalAnswers = question.answers?.length ?? 0;

            return (
              <div
                key={question.id}
                className={`rounded-xl border-2 ${color.light} overflow-hidden transition-shadow hover:shadow-md`}
              >
                <div className="flex items-stretch">
                  <div className={`${color.bg} w-1.5 shrink-0`} />
                  <div className="flex items-center gap-4 p-4 flex-1 min-w-0">
                    <div className={`${color.bg} w-10 h-10 rounded-full flex items-center justify-center shrink-0`}>
                      <span className="text-white font-bold text-sm">{index + 1}</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 truncate">{question.text}</p>
                      <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="w-3 h-3" />
                          {question.timeLimit}с
                        </span>
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <Star className="w-3 h-3" />
                          {question.points} очк
                        </span>
                        <span className="text-xs text-slate-500">
                          {question.answerType === 'SINGLE' ? 'Один ответ' : 'Несколько ответов'}
                        </span>
                        {totalAnswers > 0 && (
                          <span className="flex items-center gap-1 text-xs text-green-600">
                            <CheckCircle2 className="w-3 h-3" />
                            {correctCount} из {totalAnswers} правильных
                          </span>
                        )}
                      </div>
                      {question.answers && question.answers.length > 0 && (
                        <div className="flex gap-1.5 mt-2 flex-wrap">
                          {question.answers.slice(0, 4).map((answer, ai) => {
                            const ansColor = CARD_COLORS[ai % CARD_COLORS.length].answers;
                            return (
                              <span
                                key={answer.id || ai}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs text-white ${ansColor} ${answer.isCorrect ? 'ring-2 ring-white ring-offset-1' : 'opacity-70'}`}
                              >
                                {answer.isCorrect && <CheckCircle2 className="w-3 h-3" />}
                                <span className="truncate max-w-[80px]">{answer.text || `Ответ ${ai + 1}`}</span>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(question)}
                        className="h-8 w-8 p-0 text-slate-500 hover:text-purple-600 hover:bg-purple-100"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(question.id)}
                        disabled={deletingId === question.id}
                        className="h-8 w-8 p-0 text-slate-500 hover:text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isFormOpen && (
        <QuestionForm
          quizId={quizId}
          question={selectedQuestion}
          questionCount={questions.length}
          open={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
