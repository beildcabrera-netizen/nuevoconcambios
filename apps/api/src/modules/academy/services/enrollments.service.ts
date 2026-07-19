import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { EnrollmentsRepository } from '../repositories/enrollments.repository';
import { AntiquityDiscountCalculator } from './calculators/antiquity-discount.calculator';

@Injectable()
export class EnrollmentsService {
  constructor(
    private enrollmentsRepository: EnrollmentsRepository,
    private discountCalculator: AntiquityDiscountCalculator,
  ) {}

  async findAll(studentId?: string, groupId?: string) {
    return this.enrollmentsRepository.findAll(studentId, groupId);
  }

  async findById(id: string) {
    const enrollment = await this.enrollmentsRepository.findById(id);
    if (!enrollment) {
      throw new NotFoundException(`Inscripción con ID ${id} no encontrada`);
    }
    return enrollment;
  }

  async create(data: any) {
    // Verificar inscripción activa existente
    const activeEnrollment = await this.enrollmentsRepository.getActiveByStudent(data.studentId);
    if (activeEnrollment && activeEnrollment.groupId !== data.groupId) {
      throw new BadRequestException('El estudiante ya tiene una inscripción activa. Debe cancelar o cambiar de grupo.');
    }

    // Verificar conflicto de horarios
    const hasConflict = await this.enrollmentsRepository.checkScheduleConflict(data.studentId, data.groupId);
    if (hasConflict) {
      throw new BadRequestException('El horario de este grupo se superpone con otra inscripción activa del estudiante.');
    }

    // Calcular descuento por antigüedad si es renovación
    let discountPercent = 0;
    if (data.previousEnrollmentDate) {
      const { discountPercent: calcDiscount } = this.discountCalculator.calculate(
        new Date(data.previousEnrollmentDate),
      );
      discountPercent = calcDiscount;
    }

    return this.enrollmentsRepository.create({
      ...data,
      discountPercent,
      status: 'ACTIVE',
    });
  }

  async update(id: string, data: any) {
    await this.findById(id);
    return this.enrollmentsRepository.update(id, data);
  }

  async remove(id: string) {
    await this.findById(id);
    return this.enrollmentsRepository.remove(id);
  }

  async changeGroup(enrollmentId: string, newGroupId: string) {
    const enrollment = await this.findById(enrollmentId);

    // Verificar conflicto de horarios
    const hasConflict = await this.enrollmentsRepository.checkScheduleConflict(
      enrollment.studentId,
      newGroupId,
    );
    if (hasConflict) {
      throw new BadRequestException('El nuevo horario se superpone con otra inscripción activa.');
    }

    return this.enrollmentsRepository.update(enrollmentId, {
      groupId: newGroupId,
      changeReason: data?.changeReason || 'Cambio de grupo',
    });
  }

  async freeze(enrollmentId: string, reason: string, days: number) {
    const enrollment = await this.findById(enrollmentId);

    return this.enrollmentsRepository.update(enrollmentId, {
      status: 'FROZEN',
      freezeReason: reason,
      freezeDays: days,
      frozenAt: new Date(),
    });
  }

  async unfreeze(enrollmentId: string) {
    const enrollment = await this.findById(enrollmentId);

    return this.enrollmentsRepository.update(enrollmentId, {
      status: 'ACTIVE',
      unfrozenAt: new Date(),
    });
  }
}
