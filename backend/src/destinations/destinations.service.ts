import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDestinationDto, UpdateDestinationDto } from './destinations.dto';
import { autoTranslate, parseEntityTranslations } from '../utils/translation.util';

@Injectable()
export class DestinationsService {
  private translatedFields = ['name', 'description'];

  constructor(private prisma: PrismaService) {}

  async create(dto: CreateDestinationDto) {
    const dataToSave: any = { ...dto };
    
    // Auto-translate fields
    for (const field of this.translatedFields) {
      if (dataToSave[field]) {
        dataToSave[field] = await autoTranslate(dataToSave[field] as string);
      }
    }

    return this.prisma.destination.create({
      data: dataToSave,
    });
  }

  async findAll(lang: string = 'ar') {
    const destinations = await this.prisma.destination.findMany();
    return destinations.map(d => parseEntityTranslations(d, lang, this.translatedFields));
  }

  async findOne(id: number, lang: string = 'ar') {
    const destination = await this.prisma.destination.findUnique({
      where: { id },
    });
    if (!destination) throw new NotFoundException('Destination not found');
    return parseEntityTranslations(destination, lang, this.translatedFields);
  }

  async update(id: number, dto: UpdateDestinationDto) {
    const dataToSave: any = { ...dto };
    
    // Auto-translate fields
    for (const field of this.translatedFields) {
      if (dataToSave[field]) {
        dataToSave[field] = await autoTranslate(dataToSave[field] as string);
      }
    }

    return this.prisma.destination.update({
      where: { id },
      data: dataToSave,
    });
  }

  async remove(id: number) {
    return this.prisma.destination.delete({
      where: { id },
    });
  }
}

