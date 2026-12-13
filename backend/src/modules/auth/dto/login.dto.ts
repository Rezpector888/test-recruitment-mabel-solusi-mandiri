import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().min(1).max(1024),
});

export type LoginDto = z.infer<typeof loginSchema>;
