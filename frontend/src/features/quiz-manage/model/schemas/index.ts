import { z } from 'zod';

export const quizSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  category: z.string().optional(),
});

export type QuizFormData = z.infer<typeof quizSchema>;
