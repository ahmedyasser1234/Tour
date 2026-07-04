import { Controller, Get, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../enums';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('stats')
@Controller('stats')
export class StatsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get admin analytics data' })
  async getStats() {
    const totalUsers = await this.prisma.user.count();
    
    // Total revenue from confirmed/completed bookings
    const completedBookings = await this.prisma.booking.findMany({
      where: {
        status: { in: ['CONFIRMED', 'COMPLETED'] },
      },
    });
    const totalRevenue = completedBookings.reduce((sum, b) => sum + b.totalPrice, 0);

    const totalBookings = await this.prisma.booking.count();

    // Group bookings by month for chart (last 6 months dummy logic or actual logic)
    const bookingsByMonth = await this.prisma.$queryRaw`
      SELECT strftime('%Y-%m', date) as month, SUM(totalPrice) as revenue, COUNT(id) as count
      FROM Booking
      WHERE status IN ('CONFIRMED', 'COMPLETED')
      GROUP BY strftime('%Y-%m', date)
      ORDER BY month DESC
      LIMIT 6
    `;

    // Top selling services
    const topServices = await this.prisma.booking.groupBy({
      by: ['serviceId'],
      _count: { id: true },
      where: { serviceId: { not: null } },
      orderBy: { _count: { id: 'desc' } },
      take: 5,
    });

    const populatedTopServices = await Promise.all(
      topServices.map(async (ts) => {
        const service = await this.prisma.service.findUnique({ where: { id: ts.serviceId as number } });
        return { name: service?.name || 'Unknown', count: ts._count.id };
      })
    );

    return {
      totalUsers,
      totalRevenue,
      totalBookings,
      revenueChart: bookingsByMonth,
      topServices: populatedTopServices,
    };
  }
}
