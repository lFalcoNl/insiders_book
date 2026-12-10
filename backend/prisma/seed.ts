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
      { title: 'Кобзар', author: 'Тарас Шевченко', coverId: 6826629 },
      { title: 'В неділю рано зілля копала', author: 'Ольга Кобилянська', coverId: 3038078 },
      { title: 'Місто', author: 'Валер’ян Підмогильний', coverId: 12648742 },
      { title: 'Амадока', author: 'Софія Андрухович', coverId: 15224920 },
      { title: 'Карбід', author: 'Андрій Любка', coverId: 13563349 }
    ]
  },
  {
    name: 'Tester2',
    email: 'tester2@example.com',
    books: [
      { title: 'Гайдамаки', author: 'Тарас Шевченко', coverId: 11877994 },
      { title: 'Солодка Даруся', author: 'Марія Матіос', coverId: 12707180 },
      { title: 'Тигролови', author: 'Іван Багряний', coverId: 12648826 },
      { title: 'Інтернат', author: 'Сергій Жадан', coverId: 10710124 },
      { title: 'Забуття', author: 'Таня Малярчук', coverId: 14621678 }
    ]
  },
  {
    name: 'Tester3',
    email: 'tester3@example.com',
    books: [
      { title: 'Лісова пісня', author: 'Леся Українка', coverId: 13270722 },
      { title: 'Захар Беркут', author: 'Іван Франко', coverId: 6071630 },
      { title: 'Я (Романтика)', author: 'Микола Хвильовий', coverId: 12504229 },
      { title: 'Месопотамія', author: 'Сергій Жадан', coverId: 15245106 }
    ]
  },
  {
    name: 'Tester4',
    email: 'tester4@example.com',
    books: [
      { title: 'Кассандра', author: 'Леся Українка', coverId: 13871704 },
      { title: 'Лис Микита', author: 'Іван Франко', coverId: 6115957 },
      { title: 'Чорний ворон', author: 'Василь Шкляр', coverId: 15225338 },
      { title: 'Депеш Мод', author: 'Сергій Жадан', coverId: 12541320 }
    ]
  },
  {
    name: 'Tester5',
    email: 'tester5@example.com',
    books: [
      { title: 'Маруся Чурай', author: 'Ліна Костенко', coverId: 12648987 },
      { title: 'Зів’яле листя', author: 'Іван Франко', coverId: 6114879 },
      { title: 'Музей покинутих секретів', author: 'Оксана Забужко', coverId: 7624755 },
      { title: 'Рекреації', author: 'Юрій Андрухович', coverId: 2100824 }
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
