import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { autoTranslate, parseEntityTranslations } from '../utils/translation.util';

@Injectable()
export class RoutesService {
  private translatedFields = ['pickup', 'dropoff'];

  constructor(private prisma: PrismaService) {}

  async findAll(lang: string = 'ar') {
    const routes = await this.prisma.route.findMany({
      orderBy: { id: 'desc' }
    });
    return routes.map(r => parseEntityTranslations(r, lang, this.translatedFields));
  }

  async findOne(id: number, lang: string = 'ar') {
    const route = await this.prisma.route.findUnique({ where: { id } });
    if (!route) throw new NotFoundException('Route not found');
    return parseEntityTranslations(route, lang, this.translatedFields);
  }

  async create(data: { pickup: string; dropoff: string; price: number; category?: string; time?: string }) {
    const dataToSave = { ...data };
    if (dataToSave.pickup) dataToSave.pickup = await autoTranslate(dataToSave.pickup);
    if (dataToSave.dropoff) dataToSave.dropoff = await autoTranslate(dataToSave.dropoff);

    return this.prisma.route.create({ data: dataToSave });
  }

  async update(id: number, data: { pickup?: string; dropoff?: string; price?: number; category?: string; time?: string }) {
    const route = await this.prisma.route.findUnique({ where: { id } });
    if (!route) throw new NotFoundException('Route not found');

    const dataToSave = { ...data };
    if (dataToSave.pickup) dataToSave.pickup = await autoTranslate(dataToSave.pickup);
    if (dataToSave.dropoff) dataToSave.dropoff = await autoTranslate(dataToSave.dropoff);

    return this.prisma.route.update({
      where: { id },
      data: dataToSave,
    });
  }

  async remove(id: number) {
    const route = await this.prisma.route.findUnique({ where: { id } });
    if (!route) throw new NotFoundException('Route not found');
    return this.prisma.route.delete({ where: { id } });
  }
}

