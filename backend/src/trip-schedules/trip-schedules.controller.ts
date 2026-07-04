import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { TripSchedulesService } from './trip-schedules.service';
import { CreateTripScheduleDto } from './dto/create-trip-schedule.dto';
import { UpdateTripScheduleDto } from './dto/update-trip-schedule.dto';

@Controller('trip-schedules')
export class TripSchedulesController {
  constructor(private readonly tripSchedulesService: TripSchedulesService) {}

  @Post()
  create(@Body() createTripScheduleDto: CreateTripScheduleDto) {
    return this.tripSchedulesService.create(createTripScheduleDto);
  }

  @Get()
  findAll() {
    return this.tripSchedulesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tripSchedulesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTripScheduleDto: UpdateTripScheduleDto) {
    return this.tripSchedulesService.update(+id, updateTripScheduleDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tripSchedulesService.remove(+id);
  }
}
