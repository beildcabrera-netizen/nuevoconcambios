import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';

@Injectable()
export class ReceiptsService {
  constructor(private prisma: PrismaService) {}

  async generateReceipt(paymentId: string): Promise<Buffer> {
    const payment = await this.prisma.academyPayment.findUnique({
      where: { id: paymentId },
      include: {
        student: true,
        turn: true,
        enrollment: {
          include: {
            group: {
              include: { plan: true },
            },
          },
        },
      },
    });

    if (!payment) {
      throw new Error('Pago no encontrado');
    }

    // Generar PDF simple (en producción usar PDFKit)
    const receiptText = `
RECIBO DE PAGO - ACADEMIA DE NATACIÓN
=====================================

Número de Recibo: ${payment.id}
Fecha: ${new Date(payment.createdAt).toLocaleDateString()}

DATOS DEL ALUMNO:
Nombre: ${payment.student.firstName} ${payment.student.lastName}
CI: ${payment.student.ci}
Grupo: ${payment.enrollment?.group?.name || 'N/A'}

DETALLE DEL PAGO:
Concepto: ${payment.concept}
Monto Original: ${payment.originalAmount.toFixed(2)} Bs
Descuento (${payment.discountPercent}%): -${payment.discountAmount.toFixed(2)} Bs
------------------------------------------
TOTAL PAGADO: ${payment.finalAmount.toFixed(2)} Bs

MÉTODO DE PAGO: ${payment.paymentMethod}
TURNO: ${payment.turn?.id || 'N/A'}

¡Gracias por su pago!
=====================================
`;

    return Buffer.from(receiptText);
  }
}
