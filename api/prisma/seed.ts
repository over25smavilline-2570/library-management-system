import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import * as bcrypt from 'bcryptjs';

if (!process.env.DATABASE_URL && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile('.env');
  } catch {
    // Ignore if .env is already loaded in environment
  }
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}

const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const defaultPasswordHash = await bcrypt.hash('2570ShaShava', 10);

  const patron = await prisma.user.upsert({
    where: { email: 'patron@library.local' },
    update: { password: defaultPasswordHash },
    create: {
      email: 'patron@library.local',
      name: 'Library Patron',
      role: Role.PATRON,
      password: defaultPasswordHash,
    },
  });

  const librarian = await prisma.user.upsert({
    where: { email: 'librarian@library.local' },
    update: { password: defaultPasswordHash },
    create: {
      email: 'librarian@library.local',
      name: 'Chief Librarian',
      role: Role.LIBRARIAN,
      password: defaultPasswordHash,
    },
  });

  const fiction = await prisma.genre.upsert({
    where: { name: 'Fiction' },
    update: {},
    create: {
      name: 'Fiction',
      description: 'Novels, stories, and literary works.',
    },
  });

  const tech = await prisma.genre.upsert({
    where: { name: 'Technology' },
    update: {},
    create: {
      name: 'Technology',
      description: 'Software engineering, systems, and computing.',
    },
  });

  const booksData = [
    {
      title: 'Things Fall Apart',
      author: 'Chinua Achebe',
      isbn: '9780385474542',
      publishedYear: 1958,
      copiesTotal: 5,
      copiesAvail: 5,
      genreId: fiction.id,
    },
    {
      title: 'The River Between',
      author: 'Ngugi wa Thiong\'o',
      isbn: '9780435905484',
      publishedYear: 1965,
      copiesTotal: 4,
      copiesAvail: 4,
      genreId: fiction.id,
    },
    {
      title: 'Clean Code',
      author: 'Robert C. Martin',
      isbn: '9780132350884',
      publishedYear: 2008,
      copiesTotal: 6,
      copiesAvail: 6,
      genreId: tech.id,
    },
    {
      title: 'Designing Data-Intensive Applications',
      author: 'Martin Kleppmann',
      isbn: '9781449373320',
      publishedYear: 2017,
      copiesTotal: 4,
      copiesAvail: 4,
      genreId: tech.id,
    },
    {
      title: 'Database Internals',
      author: 'Alex Petrov',
      isbn: '9781492040347',
      publishedYear: 2019,
      copiesTotal: 3,
      copiesAvail: 3,
      genreId: tech.id,
    },
  ];

  const createdBooks: any[] = [];
  for (const book of booksData) {
    const savedBook = await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {},
      create: book,
    });
    createdBooks.push(savedBook);
  }

  if (createdBooks[0]) {
    await prisma.review.upsert({
      where: {
        bookId_userId: {
          bookId: createdBooks[0].id,
          userId: patron.id,
        },
      },
      update: {},
      create: {
        bookId: createdBooks[0].id,
        userId: patron.id,
        rating: 5,
        comment: 'Essential reading with rich characterization and historical depth.',
      },
    });
  }

  if (createdBooks[4]) {
    await prisma.review.upsert({
      where: {
        bookId_userId: {
          bookId: createdBooks[4].id,
          userId: librarian.id,
        },
      },
      update: {},
      create: {
        bookId: createdBooks[4].id,
        userId: librarian.id,
        rating: 5,
        comment: 'Clear breakdown of distributed storage, replication, and stream processing.',
      },
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
