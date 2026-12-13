import type { PrismaClient } from '../../generated/prisma/client';
import { Segment } from '../../generated/prisma/enums';

const entities = [
  {
    name: 'Kantor Layanan Melati',
    region: 'Bandung',
    segment: Segment.B2G,
    type: 'Instansi',
  },
  {
    name: 'Toko Sinar Jaya',
    region: 'Jakarta',
    segment: Segment.B2B,
    type: 'Perusahaan',
  },
];

export default async function entitySeeder(prisma: PrismaClient) {
  for (const entity of entities) {
    await prisma.entity.upsert({
      where: { name_type_segment_region: entity },
      create: entity,
      update: {},
    });
  }
}
