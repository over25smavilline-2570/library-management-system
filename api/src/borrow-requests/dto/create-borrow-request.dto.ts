import { IsDateString, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsString()
  @IsNotEmpty()
  bookId!: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
