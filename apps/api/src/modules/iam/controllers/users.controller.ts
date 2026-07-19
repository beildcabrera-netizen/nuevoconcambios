import { Controller, Get, Post, Body, Param, Patch, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { UsersService } from '../services/users.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateUserDto, UpdateUserDto, ChangePasswordDto } from '../dto/create-user.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Post()
  @Roles(['ADMIN'])
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @Roles(['ADMIN'])
  findAll(@Query() filters: any) {
    return this.usersService.findAll(filters);
  }

  @Get(':id')
  @Roles(['ADMIN'])
  findOne(@Param('id') id: string) {
    return this.usersService.findById(id);
  }

  @Get('barcode/:barcode')
  @Roles(['ADMIN', 'RECEPCIONISTA'])
  findByBarcode(@Param('barcode') barcode: string) {
    return this.usersService.findByBarcode(barcode);
  }

  @Patch(':id')
  @Roles(['ADMIN'])
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles(['ADMIN'])
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @Post(':id/restore')
  @Roles(['ADMIN'])
  restore(@Param('id') id: string) {
    return this.usersService.restore(id);
  }

  @Post(':id/change-password')
  changePassword(
    @Param('id') id: string,
    @Body() changePasswordDto: ChangePasswordDto,
    @Request() req: any,
  ) {
    // Solo el propio usuario o admin puede cambiar contraseña
    if (req.user.id !== id && req.user.role?.name !== 'ADMIN') {
      throw new Error('No tienes permisos para cambiar esta contraseña');
    }
    return this.usersService.changePassword(id, changePasswordDto);
  }

  @Post(':id/assign-role')
  @Roles(['ADMIN'])
  assignRole(@Param('id') id: string, @Body() body: { roleId: string }) {
    return this.usersService.assignRole(id, body.roleId);
  }

  @Get('attendance/enabled')
  @Roles(['ADMIN'])
  getActiveUsersWithAttendance() {
    return this.usersService.getActiveUsersWithAttendance();
  }

  @Get('me')
  getProfile(@Request() req: any) {
    return this.usersService.findById(req.user.id);
  }
}
