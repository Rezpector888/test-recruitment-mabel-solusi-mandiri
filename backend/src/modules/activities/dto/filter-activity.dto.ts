import { z } from 'zod';
import { activitySchema } from './create-activity.dto';

export const filterActivitySchema = z
  .object({
    segment: activitySchema.shape.segment.optional(),
    status: activitySchema.shape.status.optional(),
    from: activitySchema.shape.visit_date.optional(),
    to: activitySchema.shape.visit_date.optional(),
    search: z.string().trim().optional(),
  })
  .refine(({ from, to }) => !from || !to || from <= to, {
    error: 'Tanggal akhir harus sama dengan atau setelah tanggal mulai.',
    path: ['to'],
  });

export type FilterActivityDto = z.infer<typeof filterActivitySchema>;
