import { Module } from '@nestjs/common';
import { PrismaModule } from '../../database/prisma.module';
import { PaymentsController } from './controllers/payments.controller';
import { PaymentsService } from './services/payments.service';
import { TurnsService } from './services/turns.service';
import { ReceiptsService } from './services/receipts.service';

@Module({
  imports: [PrismaModule],
  controllers: [PaymentsController],
  providers: [PaymentsService, TurnsService, ReceiptsService],
  exports: [PaymentsService, TurnsService],
})
export class PaymentsModule {}
