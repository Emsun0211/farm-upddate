import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, IsOptional, IsEmail, MaxLength, MinLength, IsNotEmpty, IsBoolean } from 'class-validator';

export class CreateFarmDto {
  @ApiProperty({
    description: 'Name of the farm',
    example: 'Green Valley Poultry Farm',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({
    description: 'Location of the farm',
    example: '123 Farm Road, City, State',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  location?: string;

  @ApiProperty({
    description: 'Type of farm operation',
    example: 'Layers',
    enum: ['Layers', 'Broilers', 'Mixed'],
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  farmType?: string;

  @ApiProperty({
    description: 'Owner name',
    example: 'John Doe',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  ownerName?: string;

  @ApiProperty({
    description: 'Owner email',
    example: 'owner@example.com',
    required: false,
  })
  @IsEmail()
  @IsOptional()
  ownerEmail?: string;

  @ApiProperty({
    description: 'Owner phone number',
    example: '+1234567890',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  ownerPhone?: string;

  @ApiProperty({
    description: 'Currency code',
    example: 'USD',
    default: 'USD',
  })
  @IsString()
  @IsOptional()
  @MaxLength(10)
  currency?: string;

  @ApiProperty({
    description: 'Date format preference',
    example: 'YYYY-MM-DD',
    default: 'YYYY-MM-DD',
  })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  dateFormat?: string;

  @ApiProperty({
    description: 'Fiscal year start date',
    example: '01-01',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(10)
  fiscalYearStart?: string;

  @ApiProperty({
    description: 'Is active',
    example: true,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  @IsBoolean()
  @IsNotEmpty()
  // @Default(true)
  @Transform(({ value }) => value === 'true')
  isActive: boolean;
}