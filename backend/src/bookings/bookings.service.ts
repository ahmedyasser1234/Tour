import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateBookingDto, UpdateBookingStatusDto } from './bookings.dto';

@Injectable()
export class BookingsService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService
  ) {}

  async create(userId: number | null, dto: CreateBookingDto) {
    let totalPrice = 0;

    if ((dto.transferType === 'local' || dto.transferType === 'sinai') && dto.pickup && dto.dropoff) {
      const category = dto.transferType === 'local' ? 'SHARM' : 'SINAI';
      const route = await this.prisma.route.findFirst({
        where: { pickup: dto.pickup, dropoff: dto.dropoff, category }
      });
      if (route) {
        totalPrice = route.price * dto.passengers;
      }
      
      if (dto.serviceId) {
        const service = await this.prisma.service.findUnique({ where: { id: dto.serviceId } });
        if (!service) throw new NotFoundException('Service not found');
        if (route) {
          totalPrice = (route.price + service.price) * dto.passengers;
        } else {
          totalPrice = service.price * dto.passengers;
        }

        if (service.capacity && dto.passengers > service.capacity) {
          throw new BadRequestException(`عفواً، أقصى عدد مسموح به هو ${service.capacity} ركاب في هذه السيارة.`);
        }
      }
    } else if (dto.tripScheduleId) {
      const schedule = await this.prisma.tripSchedule.findUnique({
        where: { id: dto.tripScheduleId },
        include: { service: true }
      });
      if (!schedule) throw new NotFoundException('Schedule not found');
      
      const service = schedule.service;
      totalPrice = service.price * dto.passengers;
      dto.serviceId = service.id;

      if (service.capacity) {
        const targetDate = new Date(dto.date);
        targetDate.setHours(0, 0, 0, 0);
        const nextDate = new Date(targetDate);
        nextDate.setDate(nextDate.getDate() + 1);

        const existingBookings = await this.prisma.booking.findMany({
          where: {
            tripScheduleId: dto.tripScheduleId,
            date: { gte: targetDate, lt: nextDate },
            status: { not: 'CANCELLED' }
          }
        });
        const bookedPassengers = existingBookings.reduce((sum, b) => sum + b.passengers, 0);
        
        if (bookedPassengers + dto.passengers > service.capacity) {
          const remaining = service.capacity - bookedPassengers;
          if (remaining <= 0) throw new BadRequestException('عفواً، هذه الرحلة ممتلئة بالكامل في هذا اليوم.');
          else throw new BadRequestException(`عفواً، لا يوجد مقاعد كافية. المقاعد المتبقية: ${remaining}`);
        }
      }
    } else if (dto.serviceId) {
      const service = await this.prisma.service.findUnique({ where: { id: dto.serviceId } });
      if (!service) throw new NotFoundException('Service not found');
      totalPrice = service.price * dto.passengers;

      if (service.capacity) {
        if (service.type === 'TRANSFER') {
          if (dto.passengers > service.capacity) {
            throw new BadRequestException(`عفواً، أقصى عدد مسموح به هو ${service.capacity} ركاب في هذه السيارة.`);
          }
        } else {
          // Shared capacity check (like Yacht, etc.)
          const targetDate = new Date(dto.date);
          targetDate.setHours(0, 0, 0, 0); 
          const nextDate = new Date(targetDate);
          nextDate.setDate(nextDate.getDate() + 1);

          const existingBookings = await this.prisma.booking.findMany({
            where: {
              serviceId: dto.serviceId,
              date: { gte: targetDate, lt: nextDate },
              status: { not: 'CANCELLED' }
            }
          });
          const bookedPassengers = existingBookings.reduce((sum, b) => sum + b.passengers, 0);
          
          if (bookedPassengers + dto.passengers > service.capacity) {
            const remaining = service.capacity - bookedPassengers;
            if (remaining <= 0) throw new BadRequestException('عفواً، هذه الرحلة ممتلئة بالكامل في هذا اليوم.');
            else throw new BadRequestException(`عفواً، لا يوجد مقاعد كافية. المقاعد المتبقية: ${remaining}`);
          }
        }
      }
    }

    return this.prisma.booking.create({
      data: {
        userId,
        serviceId: dto.serviceId,
        tripScheduleId: dto.tripScheduleId,
        date: new Date(dto.date),
        time: dto.time,
        passengers: dto.passengers,
        totalPrice,
        pickup: dto.pickup,
        dropoff: dto.dropoff,
        transferType: dto.transferType,
      },
    });
  }

  async findAllForUser(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { service: true },
    });
  }

  async findAll() {
    return this.prisma.booking.findMany({
      include: { user: true, service: true },
    });
  }

  async updateStatus(id: number, dto: UpdateBookingStatusDto) {
    const updated = await this.prisma.booking.update({
      where: { id },
      data: dto,
    });

    if (updated.userId) {
      await this.notificationsService.createNotification(
        updated.userId,
        'Booking Update',
        `Your booking #BKG-${updated.id.toString().padStart(4, '0')} has been marked as ${dto.status}.`
      );
    }

    return updated;
  }

  async update(id: number, data: any) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException('Booking not found');

    const updated = await this.prisma.booking.update({
      where: { id },
      data,
    });

    if (updated.userId) {
      await this.notificationsService.createNotification(
        updated.userId,
        'Booking Details Updated',
        `Your booking #BKG-${updated.id.toString().padStart(4, '0')} details have been updated by an admin.`
      );
    }

    return updated;
  }

  async remove(id: number) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException('Booking not found');

    const deleted = await this.prisma.booking.delete({
      where: { id },
    });

    if (deleted.userId) {
      await this.notificationsService.createNotification(
        deleted.userId,
        'Booking Cancelled',
        `Your booking #BKG-${deleted.id.toString().padStart(4, '0')} has been cancelled by an admin.`
      );
    }

    return deleted;
  }
}
