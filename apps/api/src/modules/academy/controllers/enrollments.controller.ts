import { Controller, Get, Post, Body, Param, Patch, UseGuards } from '@nestjs/common';
import { EnrollmentsService } from '../services/enrollments.service';
import { JwtAuthGuard } from '../../iam/guards/jwt-auth.guard';

@Controller('api/v1/enrollments')
@UseGuards(JwtAuthGuard)
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Get()
  findAll(@Query('studentId') studentId?: string, @Query('groupId') groupId?: string) {
    return this.enrollmentsService.findAll(studentId, groupId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.enrollmentsService.findById(id);
  }

  @Post()
  create(@Body() data: any) {
    return this.enrollmentsService.create(data);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.enrollmentsService.update(id, data);
  }

  @Patch(':id/change-group')
  changeGroup(@Param('id') id: string, @Body('newGroupId') newGroupId: string) {
    return this.enrollmentsService.changeGroup(id, newGroupId);
  }

  @Patch(':id/freeze')
  freeze(@Param('id') id: string, @Body('reason') reason: string, @Body('days') days: number) {
    return this.enrollmentsService.freeze(id, reason, days);
  }

  @Patch(':id/unfreeze')
  unfreeze(@Param('id') id: string) {
    return this.enrollmentsService.unfreeze(id);
  }
}
