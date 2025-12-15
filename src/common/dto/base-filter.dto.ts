import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsBoolean, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * Base Filter DTO
 * 
 * Common filter fields that can be extended for specific resources.
 * 
 * Usage:
 * export class FarmFilterDto extends BaseFilterDto {
 *   @IsOptional()
 *   @IsString()
 *   name?: string;
 * }
 */
export class BaseFilterDto {
  @ApiPropertyOptional({
    description: 'Search term (searches across common fields)',
    example: 'green valley',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Filter by active status',
    example: true,
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isActive?: boolean;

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

