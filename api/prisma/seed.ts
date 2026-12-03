import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, Role } from '@prisma/client';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL is missing in .env');

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const librarian = await prisma.user.upsert({
    where: { email: 'librarian@library.org' },
    update: {},
    create: {
      email: 'librarian@library.org',
      name: 'Grace Wanjiku',
      role: Role.LIBRARIAN,
    },
  });

  const patron = await prisma.user.upsert({
    where: { email: 'patron@library.org' },
    update: {},
    create: {
      email: 'patron@library.org',
      name: 'Daniel Kiprop',
      role: Role.PATRON,
    },
  });

  const genreDefs = [
    { name: 'Fiction', description: 'Novels, literary works, and narrative fiction' },
    { name: 'Science & Technology', description: 'Computing, engineering, physics, and applied science' },
    { name: 'History', description: 'World history, biographies, and historical analysis' },
    { name: 'Economics & Business', description: 'Markets, development economics, strategy, and finance' },
    { name: 'Fantasy & Sci-Fi', description: 'Speculative worlds, science fiction, and epic fantasy' },
  ];

  const genresByName = new Map<string, string>();
  for (const g of genreDefs) {
    const record = await prisma.genre.upsert({
      where: { name: g.name },
      update: { description: g.description },
      create: g,
    });
    genresByName.set(record.name, record.id);
  }

  const getGenreId = (name: string): string => {
    const id = genresByName.get(name);
    if (!id) throw new Error(`Missing genre: ${name}`);
    return id;
  };

  const booksData = [
    { title: 'Things Fall Apart', author: 'Chinua Achebe', isbn: '978-0385474542', publishedYear: 1958, copiesTotal: 4, copiesAvail: 3, genreName: 'Fiction' },
    { title: 'The River Between', author: 'Ngugi wa Thiong’o', isbn: '978-0435905484', publishedYear: 1965, copiesTotal: 3, copiesAvail: 3, genreName: 'Fiction' },
    { title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '978-0061120084', publishedYear: 1960, copiesTotal: 5, copiesAvail: 4, genreName: 'Fiction' },
    { title: 'Purple Hibiscus', author: 'Chimamanda Ngozi Adichie', isbn: '978-1400033416', publishedYear: 2003, copiesTotal: 3, copiesAvail: 2, genreName: 'Fiction' },
    { title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', isbn: '978-1449373320', publishedYear: 2017, copiesTotal: 3, copiesAvail: 2, genreName: 'Science & Technology' },
    { title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', publishedYear: 2008, copiesTotal: 4, copiesAvail: 4, genreName: 'Science & Technology' },
    { title: 'Computer Networking: A Top-Down Approach', author: 'James F. Kurose & Keith W. Ross', isbn: '978-0136681557', publishedYear: 2020, copiesTotal: 2, copiesAvail: 2, genreName: 'Science & Technology' },
    { title: 'The Pragmatic Programmer', author: 'Andrew Hunt & David Thomas', isbn: '978-0135957059', publishedYear: 2019, copiesTotal: 3, copiesAvail: 3, genreName: 'Science & Technology' },
    { title: 'Sapiens: A Brief History of Humankind', author: 'Yuval Noah Harari', isbn: '978-0062316097', publishedYear: 2011, copiesTotal: 4, copiesAvail: 3, genreName: 'History' },
    { title: 'King Leopold’s Ghost', author: 'Adam Hochschild', isbn: '978-0618001903', publishedYear: 1998, copiesTotal: 2, copiesAvail: 2, genreName: 'History' },
    { title: 'Guns, Germs, and Steel', author: 'Jared Diamond', isbn: '978-0393317558', publishedYear: 1997, copiesTotal: 3, copiesAvail: 3, genreName: 'History' },
    { title: 'Poor Economics', author: 'Abhijit V. Banerjee & Esther Duflo', isbn: '978-1610390934', publishedYear: 2011, copiesTotal: 3, copiesAvail: 2, genreName: 'Economics & Business' },
    { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', isbn: '978-0374533557', publishedYear: 2011, copiesTotal: 4, copiesAvail: 4, genreName: 'Economics & Business' },
    { title: 'The Wealth of Nations', author: 'Adam Smith', isbn: '978-0553585971', publishedYear: 1776, copiesTotal: 2, copiesAvail: 2, genreName: 'Economics & Business' },
    { title: 'Good to Great', author: 'Jim Collins', isbn: '978-0066620992', publishedYear: 2001, copiesTotal: 2, copiesAvail: 1, genreName: 'Economics & Business' },
    { title: 'Dune', author: 'Frank Herbert', isbn: '978-0441172719', publishedYear: 1965, copiesTotal: 4, copiesAvail: 3, genreName: 'Fantasy & Sci-Fi' },
    { title: 'The Left Hand of Darkness', author: 'Ursula K. Le Guin', isbn: '978-0441478125', publishedYear: 1969, copiesTotal: 2, copiesAvail: 2, genreName: 'Fantasy & Sci-Fi' },
    { title: 'Project Hail Mary', author: 'Andy Weir', isbn: '978-0593135204', publishedYear: 2021, copiesTotal: 3, copiesAvail: 2, genreName: 'Fantasy & Sci-Fi' },
  ];

  const createdBooks = [];
  for (const book of booksData) {
    const { genreName, ...bookFields } = book;
    const savedBook = await prisma.book.upsert({
      where: { isbn: bookFields.isbn },
      update: {
        title: bookFields.title,
        author: bookFields.author,
        publishedYear: bookFields.publishedYear,
        copiesTotal: bookFields.copiesTotal,
        copiesAvail: bookFields.copiesAvail,
        genreId: getGenreId(genreName),
      },
      create: {
        ...bookFields,
        genreId: getGenreId(genreName),
      },
    });
    createdBooks.push(savedBook);
  }

  if (createdBooks.length >= 2) {
    await prisma.review.upsert({
      where: { bookId_userId: { bookId: createdBooks[0].id, userId: patron.id } },
      update: { rating: 5, comment: 'Essential reading with rich characterization and historical depth.' },
      create: { bookId: createdBooks[0].id, userId: patron.id, rating: 5, comment: 'Essential reading with rich characterization and historical depth.' },
    });

    await prisma.review.upsert({
      where: { bookId_userId: { bookId: createdBooks[4].id, userId: librarian.id } },
      update: { rating: 5, comment: 'Clear breakdown of distributed storage, replication, and stream processing.' },
      create: { bookId: createdBooks[4].id, userId: librarian.id, rating: 5, comment: 'Clear breakdown of distributed storage, replication, and stream processing.' },
    });
  }

  console.log(`Seeded ${genresByName.size} genres, ${createdBooks.length} books, and users/reviews.`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
