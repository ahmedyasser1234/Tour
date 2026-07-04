import { IsString, IsNumber, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BookingStatus } from '../enums';

export class CreateBookingDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  serviceId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  tripScheduleId?: number;

  @ApiProperty()
  @IsDateString()
  date: string;

  @ApiProperty({ example: '10:00 AM' })
  @IsString()
  time: string;

  @ApiProperty()
  @IsNumber()
  passengers: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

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
  transferType?: string;
}

export class UpdateBookingStatusDto {
  @ApiPropertyOptional({ enum: BookingStatus })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

}
