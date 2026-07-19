import { IsString, IsOptional, IsBoolean, IsEnum, IsObject, IsNumber, IsDateString } from 'class-validator';
import { Transform } from 'class-transformer';
import { LateArrivalPolicy, EarlyDeparturePolicy, ExtraHoursPolicy } from '@prisma/client';

export class CreateRoleDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  attendanceEnabled?: boolean = false;

  @IsEnum(LateArrivalPolicy)
  @IsOptional()
  lateArrivalPolicy?: LateArrivalPolicy = 'NONE';

  @IsEnum(EarlyDeparturePolicy)
  @IsOptional()
  earlyDeparturePolicy?: EarlyDeparturePolicy = 'NONE';

  @IsEnum(ExtraHoursPolicy)
  @IsOptional()
  extraHoursPolicy?: ExtraHoursPolicy = 'NONE';

  @IsNumber()
  @IsOptional()
  graceMinutes?: number = 0;

  @IsNumber()
  @IsOptional()
  minHoursToPay?: number = 0;

  @IsNumber()
  @IsOptional()
  maxExtraHours?: number = 0;

  @IsBoolean()
  @IsOptional()
  autoClockOut?: boolean = false;

  @IsDateString()
  @IsOptional()
  autoClockOutTime?: string;

  @IsObject()
  @IsOptional()
  permissions?: any; // JSON con permisos granulares
}

export class UpdateRoleDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  attendanceEnabled?: boolean;

  @IsEnum(LateArrivalPolicy)
  @IsOptional()
  lateArrivalPolicy?: LateArrivalPolicy;

  @IsEnum(EarlyDeparturePolicy)
  @IsOptional()
  earlyDeparturePolicy?: EarlyDeparturePolicy;

  @IsEnum(ExtraHoursPolicy)
  @IsOptional()
  extraHoursPolicy?: ExtraHoursPolicy;

  @IsNumber()
  @IsOptional()
  graceMinutes?: number;

  @IsNumber()
  @IsOptional()
  minHoursToPay?: number;

  @IsNumber()
  @IsOptional()
  maxExtraHours?: number;

  @IsBoolean()
  @IsOptional()
  autoClockOut?: boolean;

  @IsDateString()
  @IsOptional()
  autoClockOutTime?: string;

  @IsObject()
  @IsOptional()
  permissions?: any;
}

export class FilterRolesDto {
  @IsString()
  @IsOptional()
  search?: string;

  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  attendanceEnabled?: boolean;
}

export class UpdatePermissionsDto {
  @IsObject()
  permissions: any;
}
