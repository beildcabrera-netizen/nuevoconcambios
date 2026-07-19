import { Injectable } from '@nestjs/common';
import { AttendanceStrategy, ScanResult } from './attendance.strategy';
import { PrismaService } from '../../../database/prisma.service';

@Injectable()
export class StudentAttendanceStrategy extends AttendanceStrategy {
  readonly type = 'STUDENT';

  constructor(private prisma: PrismaService) {
    super();
  }

  async handleAccess(userId: string, barcode: string, type: 'ENTRY' | 'EXIT'): Promise<ScanResult> {
    try {
      const student = await this.prisma.academyStudent.findUnique({
        where: { id: userId },
        include: {
          enrollments: {
            where: { status: 'ACTIVE' },
            include: {
              group: {
                include: { plan: true },
              },
            },
          },
        },
      });

      if (!student || student.enrollments.length === 0) {
        return {
          success: false,
          type: 'STUDENT',
          action: 'DENIED',
          name: student?.firstName || 'Desconocido',
          message: 'Sin inscripción activa',
          sound: 'error',
        };
      }

      const enrollment = student.enrollments[0];
      const group = enrollment.group;

      // Validar horario
      const now = new Date();
      const scheduleStart = group.scheduleStart;
      const toleranceMinutes = group.toleranceMinutes || 15;

      const startHour = parseInt(scheduleStart.split(':')[0]);
      const startMin = parseInt(scheduleStart.split(':')[1]);
      const validFrom = new Date(now);
      validFrom.setHours(startHour, startMin - toleranceMinutes, 0, 0);

      const endHour = parseInt(group.scheduleEnd.split(':')[0]);
      const endMin = parseInt(group.scheduleEnd.split(':')[1]);
      const validUntil = new Date(now);
      validUntil.setHours(endHour, endMin + toleranceMinutes, 0, 0);

      if (now < validFrom || now > validUntil) {
        return {
          success: false,
          type: 'STUDENT',
          action: 'DENIED',
          name: `${student.firstName} ${student.lastName}`,
          group: group.name,
          message: `Fuera de horario (${scheduleStart} - ${group.scheduleEnd})`,
          sound: 'warning',
        };
      }

      // Registrar asistencia
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      let attendance = await this.prisma.academyAttendance.findFirst({
        where: {
          studentId: userId,
          date: { gte: today },
        },
      });

      if (type === 'ENTRY') {
        if (attendance?.checkInTime) {
          return {
            success: false,
            type: 'STUDENT',
            action: 'DENIED',
            name: `${student.firstName} ${student.lastName}`,
            group: group.name,
            message: 'Entrada ya registrada',
            sound: 'warning',
          };
        }

        await this.prisma.academyAttendance.upsert({
          where: {
            studentId_date: {
              studentId: userId,
              date: today,
            },
          },
          update: {
            checkInTime: new Date(),
            status: 'PRESENT',
            checkInMethod: 'BARCODE',
          },
          create: {
            studentId: userId,
            enrollmentId: enrollment.id,
            date: today,
            checkInTime: new Date(),
            status: 'PRESENT',
            checkInMethod: 'BARCODE',
          },
        });

        return {
          success: true,
          type: 'STUDENT',
          action: 'ENTRY',
          name: `${student.firstName} ${student.lastName}`,
          group: group.name,
          message: 'Entrada registrada',
          sound: 'success',
        };
      } else {
        // EXIT
        if (!attendance?.checkInTime) {
          return {
            success: false,
            type: 'STUDENT',
            action: 'DENIED',
            name: `${student.firstName} ${student.lastName}`,
            group: group.name,
            message: 'Sin entrada registrada',
            sound: 'warning',
          };
        }

        await this.prisma.academyAttendance.update({
          where: { id: attendance.id },
          data: {
            checkOutTime: new Date(),
            checkOutMethod: 'BARCODE',
          },
        });

        return {
          success: true,
          type: 'STUDENT',
          action: 'EXIT',
          name: `${student.firstName} ${student.lastName}`,
          group: group.name,
          message: 'Salida registrada',
          sound: 'success',
        };
      }
    } catch (error) {
      return {
        success: false,
        type: 'STUDENT',
        action: 'DENIED',
        name: 'Error',
        message: error.message,
        sound: 'error',
      };
    }
  }
}
