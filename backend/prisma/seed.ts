import { prisma } from '../lib/prisma';
import activitySeeder from './seeder/activity.seeder';
import entitySeeder from './seeder/entity.seeder';
import userSeeder from './seeder/user.seeder';

async function main() {
  await userSeeder(prisma);
  const entities = await entitySeeder(prisma);
  await activitySeeder(prisma, entities);
  console.info('Seed selesai.');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
