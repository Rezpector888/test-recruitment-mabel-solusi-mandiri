import type { z } from 'zod';
import { activitySchema } from './create-activity.dto';

export const updateActivitySchema = activitySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    error: 'Isi minimal satu field aktivitas.',
  });

export type UpdateActivityDto = z.infer<typeof updateActivitySchema>;
