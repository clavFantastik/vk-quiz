import axiosInstance from '@/shared/api/axios-instance';
import { Quiz } from '../types';

export async function getQuizzes(): Promise<Quiz[]> {
  const res = await axiosInstance.get('/quizzes');
  return res.data.data;
}

export async function getMyQuizzes(): Promise<Quiz[]> {
  const res = await axiosInstance.get('/quizzes/my');
  return res.data.data;
}

export async function getQuiz(id: string): Promise<Quiz> {
  const res = await axiosInstance.get(`/quizzes/${id}`);
  return res.data.data;
}
