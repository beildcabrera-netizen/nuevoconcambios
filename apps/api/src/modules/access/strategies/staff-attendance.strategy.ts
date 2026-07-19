import { Injectable } from '@nestjs/common';
import { AttendanceStrategy, ScanResult } from './attendance.strategy';
import { PrismaService } from '../../../database/prisma.service';

@Injectable()
export class StaffAttendanceStrategy extends AttendanceStrategy {
  readonly type = 'STAFF';

  constructor(private prisma: PrismaService) {
    super();
  }

  async handleAccess(userId: string, barcode: string, type: 'ENTRY' | 'EXIT'): Promise<ScanResult> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: {
          role: true,
        },
      });

      if (!user) {
        return {
          success: false,
          type: 'STAFF',
          action: 'DENIED',
          name: 'Desconocido',
          message: 'Usuario no encontrado',
          sound: 'error',
        };
      }

      // Verificar si tiene asistencia habilitada
      if (!user.attendanceEnabled) {
        return {
          success: false,
          type: 'STAFF',
          action: 'DENIED',
          name: `${user.firstName} ${user.lastName}`,
          message: 'Asistencia no habilitada',
          sound: 'warning',
        };
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      let attendance = await this.prisma.staffAttendance.findFirst({
        where: {
          userId,
          date: { gte: today },
        },
      });

      if (type === 'ENTRY') {
        if (attendance?.checkInTime) {
          return {
            success: false,
            type: 'STAFF',
            action: 'DENIED',
            name: `${user.firstName} ${user.lastName}`,
            message: 'Entrada ya registrada',
            sound: 'warning',
          };
        }

        await this.prisma.staffAttendance.upsert({
          where: {
            userId_date: {
              userId,
              date: today,
            },
          },
          update: {
            checkInTime: new Date(),
            checkInMethod: 'BARCODE',
          },
          create: {
            userId,
            date: today,
            checkInTime: new Date(),
            checkInMethod: 'BARCODE',
          },
        });

        return {
          success: true,
          type: 'STAFF',
          action: 'ENTRY',
          name: `${user.firstName} ${user.lastName}`,
          message: 'Entrada registrada',
          sound: 'success',
        };
      } else {
        // EXIT
        if (!attendance?.checkInTime) {
          return {
            success: false,
            type: 'STAFF',
            action: 'DENIED',
            name: `${user.firstName} ${user.lastName}`,
            message: 'Sin entrada registrada',
            sound: 'warning',
          };
        }

        await this.prisma.staffAttendance.update({
          where: { id: attendance.id },
          data: {
            checkOutTime: new Date(),
            checkOutMethod: 'BARCODE',
          },
        });

        return {
          success: true,
          type: 'STAFF',
          action: 'EXIT',
          name: `${user.firstName} ${user.lastName}`,
          message: 'Salida registrada',
          sound: 'success',
        };
      }
    } catch (error) {
      return {
        success: false,
        type: 'STAFF',
        action: 'DENIED',
        name: 'Error',
        message: error.message,
        sound: 'error',
      };
    }
  }
}
