import { Quiz } from '@/entities/quiz/model/types';
import { QuizFormData } from '../schemas';

export async function createQuiz(data: QuizFormData, token: string): Promise<Quiz> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost/api';

  const res = await fetch(`${API_URL}/quizzes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Не удалось создать викторину');
  }

  const result = await res.json();
  return result.data;
}

export async function updateQuiz(id: string, data: QuizFormData, token: string): Promise<Quiz> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/quizzes/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Failed to update quiz');
  }

  const result = await res.json();
  return result.data;
}

export async function deleteQuiz(id: string, token: string): Promise<void> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/quizzes/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error('Failed to delete quiz');
  }
}

export async function getMyQuizzes(token: string): Promise<Quiz[]> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/quizzes/my`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error('Failed to fetch quizzes');
  }

  const result = await res.json();
  return result.data;
}

export async function getQuiz(id: string, token: string): Promise<Quiz> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/quizzes/${id}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error('Failed to fetch quiz');
  }

  const result = await res.json();
  return result.data;
}
