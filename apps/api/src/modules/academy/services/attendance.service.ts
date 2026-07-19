import { Injectable, BadRequestException } from '@nestjs/common';
import { AttendanceRepository } from '../repositories/attendance.repository';
import { EnrollmentsRepository } from '../repositories/enrollments.repository';

@Injectable()
export class AttendanceService {
  constructor(
    private attendanceRepository: AttendanceRepository,
    private enrollmentsRepository: EnrollmentsRepository,
  ) {}

  async findAll(filters: any) {
    return this.attendanceRepository.findAll(filters);
  }

  async findById(id: string) {
    return this.attendanceRepository.findById(id);
  }

  /**
   * Registrar asistencia para alumno con validación de horario
   */
  async registerAttendance(
    studentId: string,
    type: 'ENTRY' | 'EXIT',
    method: 'BARCODE' | 'MANUAL',
  ) {
    // Obtener inscripción activa del estudiante
    const enrollment = await this.enrollmentsRepository.getActiveByStudent(studentId);
    if (!enrollment) {
      throw new BadRequestException('El estudiante no tiene una inscripción activa');
    }

    // Verificar si ya existe registro hoy
    const today = new Date();
    const existingRecord = await this.attendanceRepository.findByStudentAndDate(studentId, today);

    if (type === 'ENTRY') {
      if (existingRecord && existingRecord.checkInTime) {
        throw new BadRequestException('El estudiante ya registró entrada hoy');
      }

      // Validar horario (con tolerancia)
      const group = enrollment.group;
      const now = new Date();
      const currentTime = now.toTimeString().substring(0, 5); // HH:MM
      const scheduleStart = group.scheduleStart;
      const scheduleEnd = group.scheduleEnd;
      const toleranceMinutes = group.toleranceMinutes || 15;

      // Calcular ventana de tiempo válida
      const startHour = parseInt(scheduleStart.split(':')[0]);
      const startMin = parseInt(scheduleStart.split(':')[1]);
      const validFrom = new Date(today);
      validFrom.setHours(startHour, startMin - toleranceMinutes, 0, 0);

      const endHour = parseInt(scheduleEnd.split(':')[0]);
      const endMin = parseInt(scheduleEnd.split(':')[1]);
      const validUntil = new Date(today);
      validUntil.setHours(endHour, endMin + toleranceMinutes, 0, 0);

      // Verificar si está dentro de la ventana
      if (now < validFrom || now > validUntil) {
        throw new BadRequestException(
          `Fuera de horario. Clase: ${scheduleStart} - ${scheduleEnd} (tolerancia: ${toleranceMinutes} min)`,
        );
      }

      // Crear o actualizar registro de entrada
      if (existingRecord) {
        return this.attendanceRepository.update(existingRecord.id, {
          checkInTime: now,
          status: 'PRESENT',
          checkInMethod: method,
        });
      } else {
        return this.attendanceRepository.create({
          studentId,
          enrollmentId: enrollment.id,
          date: today,
          checkInTime: now,
          status: 'PRESENT',
          checkInMethod: method,
        });
      }
    } else {
      // EXIT
      if (!existingRecord || !existingRecord.checkInTime) {
        throw new BadRequestException('No hay registro de entrada para registrar salida');
      }

      return this.attendanceRepository.update(existingRecord.id, {
        checkOutTime: new Date(),
        checkOutMethod: method,
      });
    }
  }

  async markAbsent(studentId: string, date: Date, reason?: string) {
    const enrollment = await this.enrollmentsRepository.getActiveByStudent(studentId);
    if (!enrollment) {
      throw new BadRequestException('El estudiante no tiene una inscripción activa');
    }

    return this.attendanceRepository.create({
      studentId,
      enrollmentId: enrollment.id,
      date,
      status: 'ABSENT',
      absenceReason: reason,
    });
  }

  async getConsecutiveAbsences(studentId: string): Promise<boolean> {
    return this.attendanceRepository.getConsecutiveAbsences(studentId, 3);
  }
}
