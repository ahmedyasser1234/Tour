import { PartialType } from '@nestjs/swagger';
import { CreateTripScheduleDto } from './create-trip-schedule.dto';

export class UpdateTripScheduleDto extends PartialType(CreateTripScheduleDto) {}
