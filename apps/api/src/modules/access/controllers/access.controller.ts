import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import { AccessService } from '../services/access.service';
import { JwtAuthGuard } from '../../iam/guards/jwt-auth.guard';

@Controller('api/v1/access')
@UseGuards(JwtAuthGuard)
export class AccessController {
  constructor(private readonly accessService: AccessService) {}

  @Post('scan')
  async scanBarcode(@Body('barcode') barcode: string) {
    return this.accessService.scanBarcode(barcode);
  }

  @Post('manual')
  async registerManualAttendance(
    @Body('userId') userId: string,
    @Body('userType') userType: 'STUDENT' | 'STAFF',
    @Body('type') type: 'ENTRY' | 'EXIT',
  ) {
    return this.accessService.registerManualAttendance(userId, userType, type);
  }

  @Get('inside')
  async getPeopleInside() {
    return this.accessService.getPeopleInside();
  }
}
