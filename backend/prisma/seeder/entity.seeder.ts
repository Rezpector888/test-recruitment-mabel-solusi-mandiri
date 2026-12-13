import type { PrismaClient } from '../../generated/prisma/client';
import { Segment } from '../../generated/prisma/enums';

const entities = [
  {
    id: 'tz8m4q7np2x9w5r6k3b1y0hd',
    name: 'Kantor Layanan Melati',
    region: 'Bandung',
    segment: Segment.B2G,
    type: 'Instansi',
  },
  {
    id: 'p6x9n2v4c7m1q8z5r3k0wbyj',
    name: 'Toko Sinar Jaya',
    region: 'Jakarta',
    segment: Segment.B2B,
    type: 'Perusahaan',
  },
];

export default function entitySeeder(prisma: PrismaClient) {
  return prisma.$transaction(
    entities.map(({ id, ...identity }) =>
      prisma.entity.upsert({
        where: { name_type_segment_region: identity },
        create: { id, ...identity },
        update: {},
        select: { id: true, segment: true },
      }),
    ),
  );
}
