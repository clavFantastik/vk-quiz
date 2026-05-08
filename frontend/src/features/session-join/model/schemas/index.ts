import { z } from 'zod';

export const joinSchema = z.object({
  code: z.string().min(6).max(6).toUpperCase(),
});

export type JoinFormData = z.infer<typeof joinSchema>;
