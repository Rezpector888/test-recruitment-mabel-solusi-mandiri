import type { Entity, PrismaClient } from '../../generated/prisma/client';
import { ActivityStatus } from '../../generated/prisma/enums';

const visits = [
  {
    visitDate: new Date('2026-12-10T00:00:00.000Z'),
    status: ActivityStatus.VISITED,
    salesName: 'Dewi Pratama',
  },
  {
    visitDate: new Date('2026-12-17T00:00:00.000Z'),
    status: ActivityStatus.NOT_VISITED,
    salesName: 'Rizky Saputra',
  },
];

export default async function activitySeeder(
  prisma: PrismaClient,
  entities: Pick<Entity, 'id' | 'segment'>[],
) {
  const activities = entities.flatMap(({ id: entityId, segment }) =>
    visits.map((visit) => ({
      ...visit,
      id: `demo-activity-${entityId}-${visit.status.toLowerCase()}`,
      entityId,
      segment,
    })),
  );

  await prisma.$transaction(
    activities.map((activity) =>
      prisma.activity.upsert({
        where: { id: activity.id },
        create: activity,
        update: {},
      }),
    ),
  );
}
