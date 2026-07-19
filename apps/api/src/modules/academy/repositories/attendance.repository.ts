import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class AttendanceRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(filters: any) {
    const { studentId, groupId, dateFrom, dateTo, status } = filters;
    const where: any = { deletedAt: null };

    if (studentId) where.studentId = studentId;
    if (groupId) where.enrollment = { groupId };
    if (dateFrom || dateTo) {
      where.date = {};
      if (dateFrom) where.date.gte = new Date(dateFrom);
      if (dateTo) where.date.lte = new Date(dateTo);
    }
    if (status) where.status = status;

    return this.prisma.academyAttendance.findMany({
      where,
      include: {
        student: true,
        enrollment: {
          include: {
            group: {
              include: { plan: true },
            },
          },
        },
      },
      orderBy: { date: 'desc' },
    });
  }

  async findById(id: string) {
    return this.prisma.academyAttendance.findUnique({
      where: { id },
      include: {
        student: true,
        enrollment: {
          include: {
            group: true,
          },
        },
      },
    });
  }

  async create(data: any) {
    return this.prisma.academyAttendance.create({ data });
  }

  async update(id: string, data: any) {
    return this.prisma.academyAttendance.update({ where: { id }, data });
  }

  async remove(id: string) {
    return this.prisma.academyAttendance.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async findByStudentAndDate(studentId: string, date: Date) {
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));

    return this.prisma.academyAttendance.findFirst({
      where: {
        studentId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
        deletedAt: null,
      },
      include: {
        enrollment: {
          include: {
            group: true,
          },
        },
      },
    });
  }

  async getConsecutiveAbsences(studentId: string, limit = 3) {
    const recentAttendances = await this.prisma.academyAttendance.findMany({
      where: {
        studentId,
        status: 'ABSENT',
        deletedAt: null,
      },
      orderBy: { date: 'desc' },
      take: limit,
    });

    return recentAttendances.length >= limit;
  }
}
