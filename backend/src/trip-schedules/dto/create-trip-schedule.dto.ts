import { IsString, IsInt } from 'class-validator';

export class CreateTripScheduleDto {
  @IsInt()
  driverId: number;

  @IsInt()
  serviceId: number;

  @IsString()
  departureDays: string;

  @IsString()
  departureTime: string;
}
