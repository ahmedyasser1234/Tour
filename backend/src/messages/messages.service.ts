import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  async createMessage(data: { name: string; email: string; subject?: string; message: string }) {
    return this.prisma.message.create({
      data,
    });
  }

  async getAllMessages() {
    return this.prisma.message.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async markAsRead(id: number) {
    return this.prisma.message.update({
      where: { id },
      data: { isRead: true },
    });
  }

  async deleteMessage(id: number) {
    return this.prisma.message.delete({
      where: { id },
    });
  }
}
