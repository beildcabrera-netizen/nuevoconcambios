import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      activeStudents,
      totalPayments,
      activeTurn,
      peopleInside,
      debtors,
    ] = await Promise.all([
      this.prisma.academyStudent.count({
        where: { status: 'ACTIVE', deletedAt: null },
      }),
      this.prisma.academyPayment.aggregate({
        where: { createdAt: { gte: today } },
        _sum: { finalAmount: true },
      }),
      this.prisma.academyTurn.findFirst({
        where: { status: 'OPEN', deletedAt: null },
      }),
      this.getPeopleInsideCount(),
      this.getDebtorCount(),
    ]);

    return {
      activeStudents,
      todayRevenue: totalPayments._sum.finalAmount || 0,
      activeTurn: !!activeTurn,
      peopleInside,
      debtorsCount: debtors,
    };
  }

  async getBirthdays(days = 7) {
    const today = new Date();
    const future = new Date();
    future.setDate(future.getDate() + days);

    const students = await this.prisma.academyStudent.findMany({
      where: {
        status: 'ACTIVE',
        deletedAt: null,
        birthDate: {
          gte: today,
          lte: future,
        },
      },
      include: {
        enrollments: {
          where: { status: 'ACTIVE' },
          include: { group: true },
        },
      },
    });

    return students.map((s) => ({
      id: s.id,
      name: `${s.firstName} ${s.lastName}`,
      birthDate: s.birthDate,
      age: this.calculateAge(s.birthDate),
      phone: s.phone,
      tutorPhone: s.tutorPhone,
      group: s.enrollments[0]?.group?.name || 'N/A',
      daysUntilBirthday: Math.floor(
        (s.birthDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
      ),
    }));
  }

  private calculateAge(birthDate: Date): number {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }

  private async getPeopleInsideCount(): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [staffInside, studentsInside] = await Promise.all([
      this.prisma.staffAttendance.count({
        where: {
          date: { gte: today },
          checkInTime: { not: null },
          checkOutTime: null,
        },
      }),
      this.prisma.academyAttendance.count({
        where: {
          date: { gte: today },
          checkInTime: { not: null },
          checkOutTime: null,
        },
      }),
    ]);

    return staffInside + studentsInside;
  }

  private async getDebtorCount(): Promise<number> {
    // Implementación simplificada
    return this.prisma.academyStudent.count({
      where: { status: 'ACTIVE', deletedAt: null },
    });
  }
}
