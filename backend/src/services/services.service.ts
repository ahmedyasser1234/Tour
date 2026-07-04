import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServiceDto, UpdateServiceDto } from './services.dto';
import { ServiceType } from '../enums';
import { autoTranslate, parseEntityTranslations } from '../utils/translation.util';

@Injectable()
export class ServicesService {
  private translatedFields = ['name', 'description', 'features', 'details'];

  constructor(private prisma: PrismaService) {}

  async create(dto: CreateServiceDto) {
    const dataToSave: any = { ...dto };
    
    // Auto-translate fields
    for (const field of this.translatedFields) {
      if (dataToSave[field]) {
        dataToSave[field] = await autoTranslate(dataToSave[field] as string);
      }
    }

    return this.prisma.service.create({
      data: dataToSave,
    });
  }

  async findAll(type?: ServiceType, lang: string = 'ar') {
    const services = await this.prisma.service.findMany({
      where: type ? { type } : undefined,
      include: { schedules: { include: { driver: true } } }
    });
    return services.map(s => parseEntityTranslations(s, lang, this.translatedFields));
  }

  async findOne(id: number, lang: string = 'ar') {
    const service = await this.prisma.service.findUnique({
      where: { id },
      include: { reviews: true },
    });
    if (!service) throw new NotFoundException('Service not found');
    return parseEntityTranslations(service, lang, this.translatedFields);
  }

  async update(id: number, dto: UpdateServiceDto) {
    const dataToSave: any = { ...dto };
    
    // Auto-translate fields
    for (const field of this.translatedFields) {
      if (dataToSave[field]) {
        dataToSave[field] = await autoTranslate(dataToSave[field] as string);
      }
    }

    return this.prisma.service.update({
      where: { id },
      data: dataToSave,
    });
  }

  async remove(id: number) {
    return this.prisma.service.delete({
      where: { id },
    });
  }
}

