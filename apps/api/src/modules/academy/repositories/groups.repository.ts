import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class GroupsRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(includePlan = true) {
    return this.prisma.academyGroup.findMany({
      include: {
        plan: includePlan,
        professor: true,
        _count: {
          select: { enrollments: { where: { status: 'ACTIVE' } } },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findById(id: string) {
    return this.prisma.academyGroup.findUnique({
      where: { id },
      include: {
        plan: true,
        professor: true,
        enrollments: {
          where: { status: 'ACTIVE' },
          include: { student: true },
        },
      },
    });
  }

  async create(data: any) {
    return this.prisma.academyGroup.create({ data });
  }

  async update(id: string, data: any) {
    return this.prisma.academyGroup.update({ where: { id }, data });
  }

  async remove(id: string) {
    return this.prisma.academyGroup.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async getOccupancy(groupId: string) {
    const group = await this.findById(groupId);
    if (!group) return null;

    const activeEnrollments = group.enrollments.length;
    const occupancyPercent = (activeEnrollments / group.maxCapacity) * 100;

    return {
      groupId,
      activeEnrollments,
      maxCapacity: group.maxCapacity,
      occupancyPercent,
      availableSpots: group.maxCapacity - activeEnrollments,
    };
  }

  async checkScheduleConflict(
    groupId: string,
    scheduleStart: string,
    scheduleEnd: string,
    days: string[],
    excludeGroupId?: string,
  ) {
    const conflicts = await this.prisma.academyGroup.findMany({
      where: {
        id: { not: excludeGroupId },
        scheduleStart: { lte: scheduleEnd },
        scheduleEnd: { gte: scheduleStart },
        days: { hasSome: days },
        deletedAt: null,
      },
    });

    return conflicts.length > 0;
  }
}
