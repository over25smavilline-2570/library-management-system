import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

function toMinutes(hhmm: string): number {
  const [hours, minutes] = hhmm.split(':').map(Number);
  return hours * 60 + minutes;
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string | number, dto: CreateBookingDto) {
    const startMins = toMinutes(dto.startTime);
    const endMins = toMinutes(dto.endTime);

    if (endMins <= startMins) {
      throw new BadRequestException('endTime must be after startTime');
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });

    if (!space) {
      throw new NotFoundException(`Space #${dto.spaceId} not found`);
    }

    const bookingDate = new Date(dto.date);
    if (Number.isNaN(bookingDate.getTime())) {
      throw new BadRequestException('Invalid booking date');
    }

    const dayStart = new Date(bookingDate);
    dayStart.setUTCHours(0, 0, 0, 0);
    const dayEnd = new Date(bookingDate);
    dayEnd.setUTCHours(23, 59, 59, 999);

    const existingBookings = await this.prisma.booking.findMany({
      where: {
        spaceId: dto.spaceId,
        status: BookingStatus.CONFIRMED,
        date: {
          gte: dayStart,
          lte: dayEnd,
        },
      },
    });

    const conflict = existingBookings.find((existing) => {
      const existingStart = toMinutes(existing.startTime);
      const existingEnd = toMinutes(existing.endTime);
      return startMins < existingEnd && endMins > existingStart;
    });

    if (conflict) {
      throw new ConflictException(
        `Space #${dto.spaceId} is already booked from ${conflict.startTime} to ${conflict.endTime}`,
      );
    }

    return this.prisma.booking.create({
      data: {
        userId: String(userId),
        spaceId: dto.spaceId,
        date: bookingDate,
        startTime: dto.startTime,
        endTime: dto.endTime,
        status: BookingStatus.CONFIRMED,
      },
      include: {
        space: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
      include: {
        space: true,
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }
}
