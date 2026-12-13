import { z } from 'zod';
import { Segment } from '../../../../generated/prisma/enums';

export const entitySchema = z.object({
  name: z.string().trim().min(1),
  type: z.string().trim().min(1),
  segment: z.enum(Segment),
  region: z.string().trim().min(1),
  is_master: z.boolean(),
});

export const createEntitySchema = entitySchema.extend({
  is_master: entitySchema.shape.is_master.default(true),
});

export type CreateEntityDto = z.infer<typeof createEntitySchema>;
