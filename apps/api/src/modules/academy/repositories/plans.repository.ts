import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PlansRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(activeOnly = false) {
    const where = activeOnly ? { isActive: true, deletedAt: null } : { deletedAt: null };
    return this.prisma.academyPlan.findMany({
      where,
      orderBy: [{ type: 'asc' }, { price: 'asc' }],
    });
  }

  async findById(id: string) {
    return this.prisma.academyPlan.findUnique({
      where: { id },
      include: {
        groups: {
          where: { deletedAt: null },
          include: {
            _count: {
              select: { enrollments: { where: { status: 'ACTIVE' } } },
            },
          },
        },
      },
    });
  }

  async create(data: any) {
    return this.prisma.academyPlan.create({ data });
  }

  async update(id: string, data: any) {
    return this.prisma.academyPlan.update({ where: { id }, data });
  }

  async remove(id: string) {
    return this.prisma.academyPlan.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
