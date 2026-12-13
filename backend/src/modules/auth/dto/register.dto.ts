import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().min(12).max(1024),
});

export type RegisterDto = z.infer<typeof registerSchema>;
