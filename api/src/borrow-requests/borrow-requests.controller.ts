import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private readonly borrowRequestsService: BorrowRequestsService) {}

  @Post()
  create(
    @Req() req: { user: { userId?: number; sub?: number; id?: number } },
    @Body() dto: CreateBorrowRequestDto,
  ) {
    const userId = req.user.userId ?? req.user.sub ?? req.user.id;
    return this.borrowRequestsService.create(Number(userId), dto);
  }

  @Get()
  findAll() {
    return this.borrowRequestsService.findAll();
  }

  @Patch(':id')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { role?: string } },
    @Body() body: { status: BorrowStatus; returnedAt?: string },
  ) {
    return this.borrowRequestsService.updateStatus(id, body.status, req.user?.role, body.returnedAt);
  }
}
