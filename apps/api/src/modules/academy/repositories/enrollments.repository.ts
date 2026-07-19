import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class EnrollmentsRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(studentId?: string, groupId?: string) {
    const where: any = { deletedAt: null };
    if (studentId) where.studentId = studentId;
    if (groupId) where.groupId = groupId;

    return this.prisma.academyEnrollment.findMany({
      where,
      include: {
        student: true,
        group: {
          include: { plan: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    return this.prisma.academyEnrollment.findUnique({
      where: { id },
      include: {
        student: true,
        group: {
          include: { plan: true },
        },
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });
  }

  async create(data: any) {
    return this.prisma.academyEnrollment.create({ data });
  }

  async update(id: string, data: any) {
    return this.prisma.academyEnrollment.update({ where: { id }, data });
  }

  async remove(id: string) {
    return this.prisma.academyEnrollment.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async getActiveByStudent(studentId: string) {
    return this.prisma.academyEnrollment.findFirst({
      where: { studentId, status: 'ACTIVE', deletedAt: null },
      include: {
        group: {
          include: { plan: true },
        },
      },
    });
  }

  async checkScheduleConflict(studentId: string, groupId: string) {
    const studentEnrollments = await this.prisma.academyEnrollment.findMany({
      where: { studentId, status: 'ACTIVE', deletedAt: null },
      include: { group: true },
    });

    const targetGroup = await this.prisma.academyGroup.findUnique({
      where: { id: groupId },
    });

    if (!targetGroup) return false;

    for (const enrollment of studentEnrollments) {
      if (enrollment.groupId === groupId) continue;

      // Verificar superposición de horarios
      const hasDayOverlap = enrollment.group.days.some((day: string) =>
        targetGroup.days.includes(day),
      );

      if (hasDayOverlap) {
        const timeOverlap =
          enrollment.group.scheduleStart < targetGroup.scheduleEnd &&
          enrollment.group.scheduleEnd > targetGroup.scheduleStart;

        if (timeOverlap) return true;
      }
    }

    return false;
  }
}
