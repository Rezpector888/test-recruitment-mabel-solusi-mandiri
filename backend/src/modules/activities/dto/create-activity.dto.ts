import { z } from 'zod';
import { ActivityStatus, Segment } from '../../../../generated/prisma/enums';

export const activitySchema = z.object({
  entity_id: z.string().trim().min(1),
  segment: z.enum(Segment),
  visit_date: z.iso
    .date()
    .transform((date) => new Date(`${date}T00:00:00.000Z`)),
  status: z.enum(ActivityStatus),
  sales_name: z.string().trim().nullish(),
});

export const createActivitySchema = activitySchema.extend({
  status: activitySchema.shape.status.default(ActivityStatus.NOT_VISITED),
});

export type CreateActivityDto = z.infer<typeof createActivitySchema>;
