import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

// Módulos de negocio
import { IamModule } from './modules/iam/iam.module';
import { AcademyModule } from './modules/academy/academy.module';
import { AccessModule } from './modules/access/access.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { CostsModule } from './modules/costs/costs.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';

@Module({
  imports: [
    // Configuración
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Módulos de la aplicación
    IamModule,
    AcademyModule,
    AccessModule,
    PaymentsModule,
    CostsModule,
    DashboardModule,
  ],
})
export class AppModule {}
