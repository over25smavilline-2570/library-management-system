# Library Management System

Data layer implementation for the library book catalog using **Prisma** and **PostgreSQL**.

## Schema Decisions

### Why `Book` References `Genre` Instead of Embedding It
In PostgreSQL with Prisma, `Book` links to `Genre` via a `genreId` foreign key (`@relation`) rather than duplicating genre fields or embedding them on every book row:

1. **Single Source of Truth & Easy Renaming:** If a genre is renamed or its description is updated, we update one `Genre` row instead of rewriting every `Book` record.
2. **Catalog Integrity & Filtering:** Foreign key constraints prevent invalid genre IDs, while indexing `genreId` makes filtering and grouping by genre fast.
3. **Avoids Duplication:** Genres are managed independently from individual book titles, fitting a normalized one-to-many relation (`Genre` -> `Book`).

### Additional Relations (`Review`)
- `Review` connects `Book` (`bookId`) and `User` (`userId`) with `@@unique([bookId, userId])` so each user leaves one review per book while keeping relational integrity.

## Prisma vs. Document Database (Modeling Difference)
One difference when modeling in **Prisma + PostgreSQL** versus a **document database** is **explicit schema contracts and foreign-key relationships upfront**: document databases allow flexible nested shapes per document without migrations, whereas Prisma requires defining types, enums, relations, and migration steps in `schema.prisma` to keep the database schema and client types in sync.

## Setup & Commands

```bash
cd api
cp .env.example .env
npx prisma migrate dev --name init
npx prisma db seed