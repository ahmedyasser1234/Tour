import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, Query } from '@nestjs/common';
import { CacheInterceptor } from '@nestjs/cache-manager';
import { RoutesService } from './routes.service';

@Controller('routes')
export class RoutesController {
  constructor(private readonly routesService: RoutesService) {}

  @Post()
  create(@Body() createRouteDto: { pickup: string; dropoff: string; price: number; category?: string; time?: string }) {
    return this.routesService.create(createRouteDto);
  }

  @Get()
  @UseInterceptors(CacheInterceptor)
  findAll(@Query('lang') lang?: string) {
    return this.routesService.findAll(lang || 'ar');
  }

  @Get(':id')
  @UseInterceptors(CacheInterceptor)
  findOne(@Param('id') id: string, @Query('lang') lang?: string) {
    return this.routesService.findOne(+id, lang || 'ar');
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateRouteDto: { pickup?: string; dropoff?: string; price?: number; category?: string; time?: string }) {
    return this.routesService.update(+id, updateRouteDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.routesService.remove(+id);
  }
}
