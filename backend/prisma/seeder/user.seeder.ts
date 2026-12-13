import { PasswordHasher } from '@nestjs/authentication';
import type { PrismaClient } from '../../generated/prisma/client';

export default async function userSeeder(prisma: PrismaClient) {
  
  const email = process.env.DEMO_EMAIL ?? 'admin@example.com'
  const password = 'admin123'
  const passwordHash = await new PasswordHasher().hash(password);
  await prisma.user.upsert({
    where: { email },
    create: { email, passwordHash},
    update: { email, passwordHash},
  });
}
