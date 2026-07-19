import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { StudentAttendanceStrategy } from './strategies/student-attendance.strategy';
import { StaffAttendanceStrategy } from './strategies/staff-attendance.strategy';
import { ScanResult } from './strategies/attendance.strategy';

@Injectable()
export class AccessService {
  constructor(
    private prisma: PrismaService,
    private studentStrategy: StudentAttendanceStrategy,
    private staffStrategy: StaffAttendanceStrategy,
  ) {}

  async scanBarcode(barcode: string): Promise<ScanResult> {
    // Buscar usuario por barcode en cache o DB
    let user: any = await this.prisma.user.findFirst({
      where: { barcode },
      include: { role: true },
    });

    if (user) {
      // Es personal/profesor/admin
      return this.staffStrategy.handleAccess(user.id, barcode, 'ENTRY');
    }

    // Buscar estudiante
    const student = await this.prisma.academyStudent.findFirst({
      where: { barcode },
    });

    if (student) {
      return this.studentStrategy.handleAccess(student.id, barcode, 'ENTRY');
    }

    // No encontrado
    return {
      success: false,
      type: 'UNKNOWN',
      action: 'DENIED',
      name: 'Desconocido',
      message: 'Código no registrado',
      sound: 'error',
    };
  }

  async registerManualAttendance(
    userId: string,
    userType: 'STUDENT' | 'STAFF',
    type: 'ENTRY' | 'EXIT',
  ): Promise<ScanResult> {
    if (userType === 'STUDENT') {
      return this.studentStrategy.handleAccess(userId, '', type);
    } else {
      return this.staffStrategy.handleAccess(userId, '', type);
    }
  }

  async getPeopleInside(): Promise<any[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Personal dentro
    const staffInside = await this.prisma.staffAttendance.findMany({
      where: {
        date: { gte: today },
        checkInTime: { not: null },
        checkOutTime: null,
      },
      include: {
        user: {
          include: { role: true },
        },
      },
    });

    // Estudiantes dentro
    const studentsInside = await this.prisma.academyAttendance.findMany({
      where: {
        date: { gte: today },
        checkInTime: { not: null },
        checkOutTime: null,
      },
      include: {
        student: true,
        enrollment: {
          include: { group: true },
        },
      },
    });

    return [
      ...staffInside.map((s) => ({
        id: s.userId,
        name: `${s.user.firstName} ${s.user.lastName}`,
        type: 'STAFF',
        role: s.user.role.name,
        checkInTime: s.checkInTime,
        duration: Math.floor((Date.now() - s.checkInTime.getTime()) / 60000), // minutos
      })),
      ...studentsInside.map((s) => ({
        id: s.studentId,
        name: `${s.student.firstName} ${s.student.lastName}`,
        type: 'STUDENT',
        group: s.enrollment?.group?.name || 'N/A',
        checkInTime: s.checkInTime,
        duration: Math.floor((Date.now() - s.checkInTime.getTime()) / 60000),
      })),
    ];
  }
}
