import axiosInstance from '@/shared/api/axios-instance';
import { Question, Answer } from '@/entities/quiz/model/types';

export async function getQuestions(quizId: string): Promise<Question[]> {
  const res = await axiosInstance.get(`/quizzes/${quizId}/questions`);
  return res.data.data;
}

export async function createQuestion(
  quizId: string,
  data: Omit<Question, 'id' | 'quizId' | 'answers'>
): Promise<Question> {
  const res = await axiosInstance.post(`/quizzes/${quizId}/questions`, data);
  return res.data.data;
}

export async function updateQuestion(
  quizId: string,
  questionId: string,
  data: Partial<Omit<Question, 'id' | 'quizId' | 'answers'>>
): Promise<Question> {
  const res = await axiosInstance.patch(`/quizzes/${quizId}/questions/${questionId}`, data);
  return res.data.data;
}

export async function deleteQuestion(quizId: string, questionId: string): Promise<void> {
  await axiosInstance.delete(`/quizzes/${quizId}/questions/${questionId}`);
}

export async function upsertAnswers(
  quizId: string,
  questionId: string,
  answers: { id?: string; text: string; isCorrect: boolean }[]
): Promise<Answer[]> {
  const res = await axiosInstance.put(`/quizzes/${quizId}/questions/${questionId}/answers`, {
    answers,
  });
  return res.data.data;
}

export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);
  const res = await axiosInstance.post('/uploads/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data.url;
}
