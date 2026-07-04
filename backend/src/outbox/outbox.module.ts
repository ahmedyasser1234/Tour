import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { EmailService } from './email.service';
import { OutboxProcessorService } from './outbox.service';

@Module({
  imports: [PrismaModule],
  providers: [EmailService, OutboxProcessorService],
  exports: [EmailService]
})
export class OutboxModule {}
