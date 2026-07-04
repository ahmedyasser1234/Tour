import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from './email.service';

@Injectable()
export class OutboxProcessorService {
  private readonly logger = new Logger(OutboxProcessorService.name);
  private isProcessing = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  @Cron(CronExpression.EVERY_10_SECONDS)
  async processOutboxMessages() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    try {
      const messages = await this.prisma.outboxMessage.findMany({
        where: {
          status: { in: ['PENDING', 'FAILED'] },
          retries: { lt: 5 }
        },
        take: 10,
        orderBy: { createdAt: 'asc' }
      });

      for (const message of messages) {
        try {
          // Optimistic locking or state change
          await this.prisma.outboxMessage.update({
            where: { id: message.id },
            data: { status: 'PROCESSING' }
          });

          if (message.type === 'EMAIL_ACTIVATION') {
            const payload = JSON.parse(message.payload);
            const link = `http://localhost:3000/activate?token=${payload.token}`;
            await this.emailService.sendActivationEmail(payload.email, link);
          } else if (message.type === 'PASSWORD_RESET') {
            const payload = JSON.parse(message.payload);
            const link = `http://localhost:3000/reset-password?token=${payload.token}`;
            await this.emailService.sendPasswordResetEmail(payload.email, link);
          }

          // Mark completed
          await this.prisma.outboxMessage.update({
            where: { id: message.id },
            data: { status: 'COMPLETED' }
          });
          this.logger.log(`Successfully processed OutboxMessage ID ${message.id}`);
        } catch (err: any) {
          this.logger.error(`Failed to process OutboxMessage ID ${message.id}: ${err.message}`);
          await this.prisma.outboxMessage.update({
            where: { id: message.id },
            data: {
              status: 'FAILED',
              error: err.message,
              retries: { increment: 1 }
            }
          });
        }
      }
    } catch (err) {
      this.logger.error('Error fetching outbox messages', err);
    } finally {
      this.isProcessing = false;
    }
  }

  // Retention Policy: Cleanup old messages
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async cleanupOutbox() {
    this.logger.log('Running daily Outbox cleanup task...');
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const deleted = await this.prisma.outboxMessage.deleteMany({
      where: {
        status: 'COMPLETED',
        createdAt: { lt: sevenDaysAgo }
      }
    });

    this.logger.log(`Cleaned up ${deleted.count} old outbox messages.`);
  }
}
