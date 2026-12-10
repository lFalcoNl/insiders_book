import { randomBytes } from 'node:crypto';
import bcrypt from 'bcrypt';
import { env } from '../src/config/env';
import { prisma } from '../src/lib/prisma';
import { Role } from '../src/generated/prisma/client';

type DemoBook = { title: string; author: string; coverId: number };

type DemoOwner = { name: string; email: string; books: DemoBook[] };

const coverUrl = (coverId: number) => `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`;

const demoOwners: DemoOwner[] = [
  {
    name: 'Tester1',
    email: 'tester1@example.com',
    books: [
      { title: 'Kobzar', author: 'Taras Shevchenko', coverId: 6826629 },
      { title: 'On Sunday Morning She Gathered Herbs', author: 'Olha Kobylianska', coverId: 3038078 },
      { title: 'The City', author: 'Valerian Pidmohylny', coverId: 12648742 },
      { title: 'Amadoka', author: 'Sofia Andrukhovych', coverId: 15224920 },
      { title: 'Carbide', author: 'Andriy Lyubka', coverId: 13563349 }
    ]
  },
  {
    name: 'Tester2',
    email: 'tester2@example.com',
    books: [
      { title: 'Haidamaky', author: 'Taras Shevchenko', coverId: 11877994 },
      { title: 'Sweet Darusya', author: 'Maria Matios', coverId: 12707180 },
      { title: 'Tiger Trappers', author: 'Ivan Bahrianyi', coverId: 12648826 },
      { title: 'The Orphanage', author: 'Serhiy Zhadan', coverId: 10710124 },
      { title: 'Forgottenness', author: 'Tanja Maljartschuk', coverId: 14621678 }
    ]
  },
  {
    name: 'Tester3',
    email: 'tester3@example.com',
    books: [
      { title: 'The Forest Song', author: 'Lesya Ukrainka', coverId: 13270722 },
      { title: 'Zakhar Berkut', author: 'Ivan Franko', coverId: 6071630 },
      { title: 'I (Romanticism)', author: 'Mykola Khvylovy', coverId: 12504229 },
      { title: 'Mesopotamia', author: 'Serhiy Zhadan', coverId: 15245106 }
    ]
  },
  {
    name: 'Tester4',
    email: 'tester4@example.com',
    books: [
      { title: 'Cassandra', author: 'Lesya Ukrainka', coverId: 13871704 },
      { title: 'Fox Mykyta', author: 'Ivan Franko', coverId: 6115957 },
      { title: 'Black Raven', author: 'Vasyl Shkliar', coverId: 15225338 },
      { title: 'Depeche Mode', author: 'Serhiy Zhadan', coverId: 12541320 }
    ]
  },
  {
    name: 'Tester5',
    email: 'tester5@example.com',
    books: [
      { title: 'Marusia Churai', author: 'Lina Kostenko', coverId: 12648987 },
      { title: 'Withered Leaves', author: 'Ivan Franko', coverId: 6114879 },
      { title: 'The Museum of Abandoned Secrets', author: 'Oksana Zabuzhko', coverId: 7624755 },
      { title: 'Recreations', author: 'Yuri Andrukhovych', coverId: 2100824 }
    ]
  }
];

const seedAdmin = async () => {
  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 10);

  await prisma.user.upsert({
    where: { email: env.ADMIN_EMAIL },
    update: { role: Role.ADMIN, passwordHash },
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

const seedDemoOwner = async ({ name, email, books }: DemoOwner) => {
  const password = process.env.DEMO_PASSWORD || randomBytes(24).toString('hex');
  const passwordHash = await bcrypt.hash(password, 10);

  const owner = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { name, email, passwordHash, emailVerifiedAt: new Date() }
  });

  const existing = await prisma.book.count({ where: { ownerId: owner.id } });
  if (existing > 0) return 0;

  await prisma.book.createMany({
    data: books.map(({ title, author, coverId }) => ({
      title,
      author,
      imageUrl: coverUrl(coverId),
      ownerId: owner.id
    }))
  });

  return books.length;
};

const seed = async () => {
  await seedAdmin();

  let added = 0;
  for (const owner of demoOwners) {
    added += await seedDemoOwner(owner);
  }

  console.log(`Demo books added: ${added}`);
};

seed()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
