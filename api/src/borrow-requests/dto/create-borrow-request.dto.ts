import { IsDateString, IsInt, IsOptional, Min } from 'class-validator';

export class CreateBorrowRequestDto {
  @IsInt()
  @Min(1)
  bookId!: number;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
