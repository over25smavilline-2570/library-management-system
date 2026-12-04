import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  create(
    @Req() req: { user: { userId?: number; sub?: number; id?: number } },
    @Body() dto: CreateBookingDto,
  ) {
    const userId = req.user.userId ?? req.user.sub ?? req.user.id;
    return this.bookingsService.create(Number(userId), dto);
  }

  @Get()
  findAll() {
    return this.bookingsService.findAll();
  }
}
