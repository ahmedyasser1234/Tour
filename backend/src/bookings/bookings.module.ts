import { Module } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { InvoiceService } from './invoice.service';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [NotificationsModule],
  providers: [BookingsService, InvoiceService],
  controllers: [BookingsController],
  exports: [BookingsService, InvoiceService]
})
export class BookingsModule {}
