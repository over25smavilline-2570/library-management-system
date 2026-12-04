import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  @MinLength(1)
  title!: string;

  @IsString()
  @MinLength(1)
  author!: string;

  @IsString()
  @MinLength(5)
  isbn!: string;

  @Type(() => Number)
  @IsInt()
  publishedYear!: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  copiesTotal!: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  copiesAvail?: number;

  @IsString()
  genreId!: string;
}

export class UpdateBookDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  author?: string;

  @IsOptional()
  @IsString()
  @MinLength(5)
  isbn?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  publishedYear?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  copiesTotal?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  copiesAvail?: number;

  @IsOptional()
  @IsString()
  genreId?: string;
}

export class QueryBooksDto {
  @IsOptional()
  @IsString()
  genreId?: string;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;
}
