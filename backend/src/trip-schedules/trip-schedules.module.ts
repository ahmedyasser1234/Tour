import { Module } from '@nestjs/common';
import { TripSchedulesService } from './trip-schedules.service';
import { TripSchedulesController } from './trip-schedules.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [TripSchedulesController],
  providers: [TripSchedulesService],
})
export class TripSchedulesModule {}
