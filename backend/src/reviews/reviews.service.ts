import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './reviews.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateReviewDto) {
    const service = await this.prisma.service.findUnique({ where: { id: dto.serviceId } });
    if (!service) throw new NotFoundException('Service not found');

    return this.prisma.review.create({
      data: {
        userId,
        serviceId: dto.serviceId,
        rating: dto.rating,
        comment: dto.comment,
      },
    });
  }

  async findAll() {
    return this.prisma.review.findMany({
      include: { user: true, service: true },
    });
  }

  async findByService(serviceId: number) {
    return this.prisma.review.findMany({
      where: { serviceId },
      include: { user: true },
    });
  }

  async remove(id: number) {
    return this.prisma.review.delete({
      where: { id },
    });
  }
}
