import { Module } from '@nestjs/common';
import { PrismaModule } from '../../database/prisma.module';
import { AccessController } from './controllers/access.controller';
import { AccessService } from './services/access.service';
import { AttendanceStrategy } from './strategies/attendance.strategy';
import { StudentAttendanceStrategy } from './strategies/student-attendance.strategy';
import { StaffAttendanceStrategy } from './strategies/staff-attendance.strategy';

@Module({
  imports: [PrismaModule],
  controllers: [AccessController],
  providers: [
    AccessService,
    AttendanceStrategy,
    StudentAttendanceStrategy,
    StaffAttendanceStrategy,
  ],
  exports: [AccessService],
})
export class AccessModule {}
