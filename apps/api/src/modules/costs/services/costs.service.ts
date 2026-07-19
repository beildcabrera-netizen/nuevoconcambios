import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';

@Injectable()
export class CostsService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters: any) {
    const { category, dateFrom, dateTo } = filters;
    const where: any = { deletedAt: null };

    if (category) where.category = category;
    if (dateFrom || dateTo) {
      where.date = {};
      if (dateFrom) where.date.gte = new Date(dateFrom);
      if (dateTo) where.date.lte = new Date(dateTo);
    }

    return this.prisma.academyOperationalCost.findMany({
      where,
      include: { user: true },
      orderBy: { date: 'desc' },
    });
  }

  async create(data: any) {
    return this.prisma.academyOperationalCost.create({
      data: {
        ...data,
        date: data.date || new Date(),
      },
      include: { user: true },
    });
  }

  async getTotalByPeriod(dateFrom: Date, dateTo: Date): Promise<number> {
    const costs = await this.prisma.academyOperationalCost.findMany({
      where: {
        date: { gte: dateFrom, lte: dateTo },
        deletedAt: null,
      },
      select: { amount: true },
    });

    return costs.reduce((sum, cost) => sum + cost.amount, 0);
  }

  async getByCategory(): Promise<any[]> {
    const costs = await this.prisma.academyOperationalCost.groupBy({
      by: ['category'],
      where: { deletedAt: null },
      _sum: { amount: true },
      _count: true,
    });

    return costs.map((c) => ({
      category: c.category,
      totalAmount: c._sum.amount || 0,
      count: c._count,
    }));
  }
}
