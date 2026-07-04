import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTripScheduleDto } from './dto/create-trip-schedule.dto';
import { UpdateTripScheduleDto } from './dto/update-trip-schedule.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TripSchedulesService {
  constructor(private prisma: PrismaService) {}

  create(createTripScheduleDto: CreateTripScheduleDto) {
    return this.prisma.tripSchedule.create({
      data: createTripScheduleDto
    });
  }

  findAll() {
    return this.prisma.tripSchedule.findMany({
      include: { driver: true, service: true }
    });
  }

  async findOne(id: number) {
    const schedule = await this.prisma.tripSchedule.findUnique({
      where: { id },
      include: { driver: true, service: true }
    });
    if (!schedule) throw new NotFoundException('Schedule not found');
    return schedule;
  }

  update(id: number, updateTripScheduleDto: UpdateTripScheduleDto) {
    return this.prisma.tripSchedule.update({
      where: { id },
      data: updateTripScheduleDto
    });
  }

  remove(id: number) {
    return this.prisma.tripSchedule.delete({
      where: { id }
    });
  }
}
