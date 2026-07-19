import { Injectable } from '@nestjs/common';

@Injectable()
export class AntiquityDiscountCalculator {
  /**
   * Calcula el descuento por antigüedad según los meses de inscripción
   * Reglas:
   * - 6-11 meses: 5% descuento
   * - 12-23 meses: 10% descuento
   * - 24+ meses: 15% descuento
   */
  calculate(enrollmentDate: Date, currentDate: Date = new Date()): { discountPercent: number; months: number } {
    const months = this.getMonthsDifference(enrollmentDate, currentDate);

    let discountPercent = 0;
    if (months >= 24) {
      discountPercent = 15;
    } else if (months >= 12) {
      discountPercent = 10;
    } else if (months >= 6) {
      discountPercent = 5;
    }

    return { discountPercent, months };
  }

  private getMonthsDifference(start: Date, end: Date): number {
    const years = end.getFullYear() - start.getFullYear();
    const months = end.getMonth() - start.getMonth();
    return years * 12 + months;
  }

  applyDiscount(amount: number, discountPercent: number): number {
    return amount * (1 - discountPercent / 100);
  }
}
