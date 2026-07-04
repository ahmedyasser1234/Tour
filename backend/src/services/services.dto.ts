import { IsString, IsNumber, IsOptional, IsEnum, IsObject, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { ServiceType } from '../enums';

export class CreateServiceDto {
  @ApiProperty({ enum: ServiceType })
  @IsEnum(ServiceType)
  type: ServiceType;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsNumber()
  price: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  capacity?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  features?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  details?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gallery?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  vehicleType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  modelYear?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pickup?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  dropoff?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  departureDays?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  departureTime?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  driverName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  driverPhone?: string;
}

export class UpdateServiceDto extends PartialType(CreateServiceDto) {}
