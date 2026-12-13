import type { z } from 'zod';
import { entitySchema } from './create-entity.dto';

export const updateEntitySchema = entitySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    error: 'Isi minimal satu field entitas.',
  });

export type UpdateEntityDto = z.infer<typeof updateEntitySchema>;
