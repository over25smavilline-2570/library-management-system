import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto, QueryBooksDto, UpdateBookDto } from './dto/book.dto';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryBooksDto) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 10, 100);
    const skip = (page - 1) * limit;

    const where: Prisma.BookWhereInput = {
      ...(query.genreId ? { genreId: query.genreId } : {}),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: 'insensitive' } },
              { author: { contains: query.search, mode: 'insensitive' } },
              { isbn: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        skip,
        take: limit,
        include: { genre: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async findOne(id: string) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true, reviews: true },
    });
    if (!book) {
      throw new NotFoundException(`Book ${id} not found`);
    }
    return book;
  }

  async create(dto: CreateBookDto) {
    const genre = await this.prisma.genre.findUnique({
      where: { id: dto.genreId },
    });
    if (!genre) {
      throw new BadRequestException(`Genre ${dto.genreId} does not exist`);
    }

    const copiesAvail = dto.copiesAvail ?? dto.copiesTotal;
    if (copiesAvail > dto.copiesTotal) {
      throw new BadRequestException(
        'copiesAvail cannot exceed copiesTotal',
      );
    }

    try {
      return await this.prisma.book.create({
        data: {
          title: dto.title.trim(),
          author: dto.author.trim(),
          isbn: dto.isbn.trim(),
          publishedYear: dto.publishedYear,
          copiesTotal: dto.copiesTotal,
          copiesAvail,
          genreId: dto.genreId,
        },
        include: { genre: true },
      });
    } catch (err: any) {
      if (err?.code === 'P2002') {
        throw new ConflictException('A book with that ISBN already exists');
      }
      throw err;
    }
  }

  async update(id: string, dto: UpdateBookDto) {
    const existing = await this.findOne(id);

    if (dto.genreId) {
      const genre = await this.prisma.genre.findUnique({
        where: { id: dto.genreId },
      });
      if (!genre) {
        throw new BadRequestException(`Genre ${dto.genreId} does not exist`);
      }
    }

    const nextTotal = dto.copiesTotal ?? existing.copiesTotal;
    const nextAvail = dto.copiesAvail ?? existing.copiesAvail;
    if (nextAvail > nextTotal) {
      throw new BadRequestException(
        'copiesAvail cannot exceed copiesTotal',
      );
    }

    try {
      return await this.prisma.book.update({
        where: { id },
        data: {
          ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
          ...(dto.author !== undefined ? { author: dto.author.trim() } : {}),
          ...(dto.isbn !== undefined ? { isbn: dto.isbn.trim() } : {}),
          ...(dto.publishedYear !== undefined
            ? { publishedYear: dto.publishedYear }
            : {}),
          ...(dto.copiesTotal !== undefined
            ? { copiesTotal: dto.copiesTotal }
            : {}),
          ...(dto.copiesAvail !== undefined
            ? { copiesAvail: dto.copiesAvail }
            : {}),
          ...(dto.genreId !== undefined ? { genreId: dto.genreId } : {}),
        },
        include: { genre: true },
      });
    } catch (err: any) {
      if (err?.code === 'P2002') {
        throw new ConflictException('A book with that ISBN already exists');
      }
      throw err;
    }
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.book.delete({ where: { id } });
  }
}
