import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsBoolean, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

/**
 * Farm Filter DTO
 * 
 * Extends pagination to add farm-specific filters.
 * 
 * Usage:
 * @Get()
 * async findAll(@Query() filter: FarmFilterDto) { ... }
 */
export class FarmFilterDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by farm name (partial match)',
    example: 'Green Valley',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Filter by farm location',
    example: 'Lagos',
  })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({
    description: 'Filter by farm type',
    example: 'Layers',
    enum: ['Layers', 'Broilers', 'Mixed'],
  })
  @IsOptional()
  @IsString()
  farmType?: string;

  @ApiPropertyOptional({
    description: 'Filter by owner email',
    example: 'owner@example.com',
  })
  @IsOptional()
  @IsString()
  ownerEmail?: string;


  @ApiPropertyOptional({
    description: 'Search term (searches in name, location, ownerName)',
    example: 'green valley',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Filter by creation date (from)',
    example: '2025-01-01',
  })
  @IsOptional()
  @IsDateString()
  createdAtFrom?: string;

  @ApiPropertyOptional({
    description: 'Filter by creation date (to)',
    example: '2025-12-31',
  })
  @IsOptional()
  @IsDateString()
  createdAtTo?: string;
}

