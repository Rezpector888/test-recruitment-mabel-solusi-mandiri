import { prisma } from '../lib/prisma';
import entitySeeder from './seeder/entity.seeder';
import userSeeder from './seeder/user.seeder';

async function main() {
  await userSeeder(prisma);
  await entitySeeder(prisma);
  console.info('Seed selesai.');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
