import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';

@Injectable()
export class PaymentsService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters: any) {
    const { studentId, turnId, status } = filters;
    const where: any = { deletedAt: null };

    if (studentId) where.studentId = studentId;
    if (turnId) where.turnId = turnId;
    if (status) where.status = status;

    return this.prisma.academyPayment.findMany({
      where,
      include: {
        student: true,
        turn: true,
        enrollment: {
          include: { group: { include: { plan: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    return this.prisma.academyPayment.findUnique({
      where: { id },
      include: {
        student: true,
        turn: true,
        enrollment: {
          include: { group: { include: { plan: true } } },
        },
      },
    });
  }

  async create(data: any) {
    // Verificar turno activo
    const activeTurn = await this.prisma.academyTurn.findFirst({
      where: { status: 'OPEN', deletedAt: null },
    });

    if (!activeTurn) {
      throw new BadRequestException('No hay un turno activo abierto');
    }

    // Calcular descuento por antigüedad si aplica
    let discountPercent = 0;
    if (data.enrollmentId) {
      const enrollment = await this.prisma.academyEnrollment.findUnique({
        where: { id: data.enrollmentId },
      });
      if (enrollment?.previousEnrollmentDate) {
        const months = this.getMonthsDifference(
          new Date(enrollment.previousEnrollmentDate),
          new Date(),
        );
        if (months >= 24) discountPercent = 15;
        else if (months >= 12) discountPercent = 10;
        else if (months >= 6) discountPercent = 5;
      }
    }

    const originalAmount = data.amount;
    const discountAmount = originalAmount * (discountPercent / 100);
    const finalAmount = originalAmount - discountAmount;

    return this.prisma.academyPayment.create({
      data: {
        ...data,
        turnId: activeTurn.id,
        originalAmount,
        discountPercent,
        discountAmount,
        finalAmount,
        status: 'COMPLETED',
      },
      include: {
        student: true,
        turn: true,
      },
    });
  }

  async getDebtorStudents(): Promise<any[]> {
    const students = await this.prisma.academyStudent.findMany({
      where: { status: 'ACTIVE', deletedAt: null },
      include: {
        enrollments: {
          where: { status: 'ACTIVE' },
          include: {
            group: { include: { plan: true } },
            payments: {
              orderBy: { createdAt: 'desc' },
              take: 1,
            },
          },
        },
      },
    });

    const debtors = [];
    const today = new Date();

    for (const student of students) {
      for (const enrollment of student.enrollments) {
        const lastPayment = enrollment.payments[0];
        const plan = enrollment.group.plan;

        // Calcular fecha de vencimiento
        let lastPaymentDate = lastPayment?.createdAt || enrollment.createdAt;
        let monthsToAdd = plan.durationMonths || 1;

        const dueDate = new Date(lastPaymentDate);
        dueDate.setMonth(dueDate.getMonth() + monthsToAdd);

        if (dueDate < today) {
          const daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
          debtors.push({
            studentId: student.id,
            studentName: `${student.firstName} ${student.lastName}`,
            studentEmail: student.email,
            studentPhone: student.phone,
            tutorPhone: student.tutorPhone,
            groupId: enrollment.group.id,
            groupName: enrollment.group.name,
            planName: plan.name,
            amountDue: plan.price,
            dueDate,
            daysOverdue,
            lastPaymentDate,
          });
        }
      }
    }

    return debtors;
  }

  private getMonthsDifference(start: Date, end: Date): number {
    const years = end.getFullYear() - start.getFullYear();
    const months = end.getMonth() - start.getMonth();
    return years * 12 + months;
  }
}
