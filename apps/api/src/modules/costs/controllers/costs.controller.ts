import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { CostsService } from '../services/costs.service';
import { JwtAuthGuard } from '../../iam/guards/jwt-auth.guard';

@Controller('api/v1/costs')
@UseGuards(JwtAuthGuard)
export class CostsController {
  constructor(private readonly costsService: CostsService) {}

  @Get()
  findAll(@Query() filters: any) {
    return this.costsService.findAll(filters);
  }

  @Post()
  create(@Body() data: any) {
    return this.costsService.create(data);
  }

  @Get('by-category')
  getByCategory() {
    return this.costsService.getByCategory();
  }
}
