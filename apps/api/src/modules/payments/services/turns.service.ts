import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';

@Injectable()
export class TurnsService {
  constructor(private prisma: PrismaService) {}

  async getActiveTurn() {
    return this.prisma.academyTurn.findFirst({
      where: { status: 'OPEN', deletedAt: null },
      include: {
        openedBy: true,
        payments: {
          include: { student: true },
        },
        withdrawals: true,
      },
    });
  }

  async openTurn(userId: string, initialAmount: number) {
    // Verificar que no haya un turno activo
    const activeTurn = await this.getActiveTurn();
    if (activeTurn) {
      throw new BadRequestException('Ya hay un turno activo abierto');
    }

    return this.prisma.academyTurn.create({
      data: {
        openedByUserId: userId,
        initialAmount,
        status: 'OPEN',
        openedAt: new Date(),
      },
      include: { openedBy: true },
    });
  }

  async closeTurn(turnId: string, finalAmount: number, observations?: string) {
    const turn = await this.prisma.academyTurn.findUnique({
      where: { id: turnId },
      include: {
        payments: true,
        withdrawals: true,
      },
    });

    if (!turn) {
      throw new BadRequestException('Turno no encontrado');
    }

    if (turn.status !== 'OPEN') {
      throw new BadRequestException('El turno ya está cerrado');
    }

    // Calcular monto esperado
    const totalPayments = turn.payments.reduce((sum, p) => sum + p.finalAmount, 0);
    const totalWithdrawals = turn.withdrawals.reduce((sum, w) => sum + w.amount, 0);
    const expectedAmount = turn.initialAmount + totalPayments - totalWithdrawals;
    const discrepancy = finalAmount - expectedAmount;

    return this.prisma.academyTurn.update({
      where: { id: turnId },
      data: {
        status: 'CLOSED',
        closedAt: new Date(),
        finalAmount,
        discrepancy,
        closingObservations: observations,
      },
    });
  }

  async addWithdrawal(turnId: string, userId: string, amount: number, reason: string) {
    const turn = await this.prisma.academyTurn.findUnique({
      where: { id: turnId },
    });

    if (!turn || turn.status !== 'OPEN') {
      throw new BadRequestException('Turno no encontrado o cerrado');
    }

    return this.prisma.academyTurnWithdrawal.create({
      data: {
        turnId,
        userId,
        amount,
        reason,
      },
    });
  }

  async getHistory(filters: any) {
    const { dateFrom, dateTo } = filters;
    const where: any = { deletedAt: null };

    if (dateFrom || dateTo) {
      where.openedAt = {};
      if (dateFrom) where.openedAt.gte = new Date(dateFrom);
      if (dateTo) where.openedAt.lte = new Date(dateTo);
    }

    return this.prisma.academyTurn.findMany({
      where,
      include: {
        openedBy: true,
        closedBy: true,
        payments: {
          include: { student: true },
        },
        withdrawals: {
          include: { user: true },
        },
      },
      orderBy: { openedAt: 'desc' },
    });
  }
}
