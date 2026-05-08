import { z } from 'zod';

export const questionSchema = z.object({
  type: z.enum(['TEXT', 'IMAGE']),
  answerType: z.enum(['SINGLE', 'MULTIPLE']),
  text: z.string().min(1, 'Question text is required'),
  imageUrl: z.string().optional(),
  timeLimit: z.number().min(5).max(120).default(30),
  points: z.number().min(10).max(1000).default(100),
  order: z.number().default(0),
});

export const answerSchema = z.object({
  id: z.string().optional(),
  text: z.string().min(1, 'Answer text is required'),
  isCorrect: z.boolean().default(false),
});

export const questionWithAnswersSchema = questionSchema.extend({
  answers: z.array(answerSchema).min(2, 'At least 2 answers required'),
});

export type QuestionFormData = z.infer<typeof questionSchema>;
export type AnswerFormData = z.infer<typeof answerSchema>;
export type QuestionWithAnswersFormData = z.infer<typeof questionWithAnswersSchema>;
