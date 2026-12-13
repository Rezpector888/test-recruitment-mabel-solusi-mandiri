import { z } from 'zod';
import { Segment } from '../../../../generated/prisma/enums';

export const filterEntitySchema = z.object({
  search: z.string().trim().optional(),
  segment: z.enum(Segment).optional(),
});

export type FilterEntityDto = z.infer<typeof filterEntitySchema>;
