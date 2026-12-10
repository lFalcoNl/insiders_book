import bcrypt from 'bcrypt';
import { env } from '../src/config/env';
import { prisma } from '../src/lib/prisma';
import { Role } from '../src/generated/prisma/client';

const seedAdmin = async () => {
  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 10);

  await prisma.user.upsert({
    where: { email: env.ADMIN_EMAIL },
    update: { role: Role.ADMIN },
    create: {
      name: 'Admin',
      email: env.ADMIN_EMAIL,
      passwordHash,
      role: Role.ADMIN,
      emailVerifiedAt: new Date()
    }
  });

  console.log(`Admin ready: ${env.ADMIN_EMAIL}`);
};

seedAdmin()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
