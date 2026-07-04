import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateDriverDto } from './dto/create-driver.dto';
import { UpdateDriverDto } from './dto/update-driver.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DriversService {
  constructor(private prisma: PrismaService) {}

  create(createDriverDto: CreateDriverDto) {
    return this.prisma.driver.create({
      data: createDriverDto
    });
  }

  findAll() {
    return this.prisma.driver.findMany({
      include: { schedules: { include: { service: true } } }
    });
  }

  async findOne(id: number) {
    const driver = await this.prisma.driver.findUnique({
      where: { id },
      include: { schedules: { include: { service: true } } }
    });
    if (!driver) throw new NotFoundException('Driver not found');
    return driver;
  }

  update(id: number, updateDriverDto: UpdateDriverDto) {
    return this.prisma.driver.update({
      where: { id },
      data: updateDriverDto
    });
  }

  remove(id: number) {
    return this.prisma.driver.delete({
      where: { id }
    });
  }
}
