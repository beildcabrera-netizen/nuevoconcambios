import { Module } from '@nestjs/common';
import { PrismaModule } from '../../database/prisma.module';
import { StudentsController } from './controllers/students.controller';
import { GroupsController } from './controllers/groups.controller';
import { PlansController } from './controllers/plans.controller';
import { EnrollmentsController } from './controllers/enrollments.controller';
import { AttendanceController } from './controllers/attendance.controller';
import { StudentsService } from './services/students.service';
import { GroupsService } from './services/groups.service';
import { PlansService } from './services/plans.service';
import { EnrollmentsService } from './services/enrollments.service';
import { AttendanceService } from './services/attendance.service';
import { AntiquityDiscountCalculator } from './services/calculators/antiquity-discount.calculator';
import { StudentsRepository } from './repositories/students.repository';
import { GroupsRepository } from './repositories/groups.repository';
import { PlansRepository } from './repositories/plans.repository';
import { EnrollmentsRepository } from './repositories/enrollments.repository';
import { AttendanceRepository } from './repositories/attendance.repository';

@Module({
  imports: [PrismaModule],
  controllers: [
    StudentsController,
    GroupsController,
    PlansController,
    EnrollmentsController,
    AttendanceController,
  ],
  providers: [
    StudentsService,
    GroupsService,
    PlansService,
    EnrollmentsService,
    AttendanceService,
    AntiquityDiscountCalculator,
    StudentsRepository,
    GroupsRepository,
    PlansRepository,
    EnrollmentsRepository,
    AttendanceRepository,
  ],
  exports: [
    StudentsService,
    GroupsService,
    PlansService,
    EnrollmentsService,
    AttendanceService,
    AntiquityDiscountCalculator,
  ],
})
export class AcademyModule {}
