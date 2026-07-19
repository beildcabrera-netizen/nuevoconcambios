import { Module } from '@nestjs/common';
import { PrismaModule } from '../../database/prisma.module';
import { CostsController } from './controllers/costs.controller';
import { CostsService } from './services/costs.service';

@Module({
  imports: [PrismaModule],
  controllers: [CostsController],
  providers: [CostsService],
  exports: [CostsService],
})
export class CostsModule {}
