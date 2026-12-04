import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  private readonly defaultFineRatePerDay = 1.0;

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });

    if (!book) {
      throw new NotFoundException(`Book #${dto.bookId} not found`);
    }

    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    if (Number.isNaN(dueDate.getTime())) {
      throw new BadRequestException('Invalid dueDate');
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: dto.bookId,
        status: BorrowStatus.PENDING,
        dueDate,
        fineAmount: 0,
      },
      include: {
        book: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        book: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  async updateStatus(
    id: number,
    status: BorrowStatus,
    actorRole?: string,
    returnedAtInput?: string,
  ) {
    const role = (actorRole ?? '').toUpperCase();
    if (role !== 'LIBRARIAN' && role !== 'ADMIN') {
      throw new ForbiddenException('Only librarians or admins can update borrow request status');
    }

    if (!Object.values(BorrowStatus).includes(status)) {
      throw new BadRequestException('Invalid borrow status');
    }

    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: { book: true },
    });

    if (!existing) {
      throw new NotFoundException(`Borrow request #${id} not found`);
    }

    const data: {
      status: BorrowStatus;
      returnedAt?: Date | null;
      fineAmount?: number;
    } = { status };

    if (status === BorrowStatus.RETURNED) {
      const returnDate = returnedAtInput ? new Date(returnedAtInput) : new Date();
      if (Number.isNaN(returnDate.getTime())) {
        throw new BadRequestException('Invalid returnedAt date');
      }
      data.returnedAt = returnDate;
      data.fineAmount = calculateFine(existing.dueDate, returnDate, this.defaultFineRatePerDay);
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data,
      include: {
        book: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }
}
