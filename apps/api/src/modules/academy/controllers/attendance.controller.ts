import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AttendanceService } from '../services/attendance.service';
import { JwtAuthGuard } from '../../iam/guards/jwt-auth.guard';

@Controller('api/v1/attendance')
@UseGuards(JwtAuthGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get()
  findAll(@Query() filters: any) {
    return this.attendanceService.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.attendanceService.findById(id);
  }

  @Post('register')
  registerAttendance(
    @Body('studentId') studentId: string,
    @Body('type') type: 'ENTRY' | 'EXIT',
    @Body('method') method: 'BARCODE' | 'MANUAL' = 'BARCODE',
  ) {
    return this.attendanceService.registerAttendance(studentId, type, method);
  }

  @Post('mark-absent')
  markAbsent(
    @Body('studentId') studentId: string,
    @Body('date') date: Date,
    @Body('reason') reason?: string,
  ) {
    return this.attendanceService.markAbsent(studentId, date, reason);
  }

  @Get('student/:studentId/consecutive-absences')
  checkConsecutiveAbsences(@Param('studentId') studentId: string) {
    return this.attendanceService.getConsecutiveAbsences(studentId);
  }
}
