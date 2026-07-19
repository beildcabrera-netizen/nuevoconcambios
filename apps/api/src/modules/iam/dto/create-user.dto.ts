import { IsString, IsOptional, IsBoolean, IsEnum, IsNumber, IsObject, IsArray, Min, IsDateString } from 'class-validator';
import { Transform } from 'class-transformer';
import { PaymentType, PaymentBase, LateArrivalPolicy, EarlyDeparturePolicy, ExtraHoursPolicy } from '@prisma/client';

export class CreateUserDto {
  @IsString()
  ci: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsString()
  @Transform(({ value }) => value?.toLowerCase().trim())
  email: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  password: string;

  @IsString()
  @IsOptional()
  barcode?: string;

  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;

  @IsString()
  @IsOptional()
  gender?: string;

  @IsString()
  @IsOptional()
  roleId?: string;

  @IsEnum(PaymentType)
  @IsOptional()
  paymentType?: PaymentType;

  @IsEnum(PaymentBase)
  @IsOptional()
  paymentBase?: PaymentBase;

  @IsNumber()
  @Min(0)
  @IsOptional()
  hourlyRate?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  fixedAmount?: number;

  @IsBoolean()
  @IsOptional()
  hasSystemAccess?: boolean;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => value?.toLowerCase().trim())
  email?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  barcode?: string;

  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;

  @IsString()
  @IsOptional()
  gender?: string;

  @IsString()
  @IsOptional()
  roleId?: string;

  @IsEnum(PaymentType)
  @IsOptional()
  paymentType?: PaymentType;

  @IsEnum(PaymentBase)
  @IsOptional()
  paymentBase?: PaymentBase;

  @IsNumber()
  @Min(0)
  @IsOptional()
  hourlyRate?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  fixedAmount?: number;

  @IsBoolean()
  @IsOptional()
  hasSystemAccess?: boolean;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class FilterUsersDto {
  @IsNumber()
  @Min(1)
  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  page?: number = 1;

  @IsNumber()
  @Min(1)
  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10))
  limit?: number = 10;

  @IsString()
  @IsOptional()
  search?: string;

  @IsString()
  @IsOptional()
  roleId?: string;

  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  isActive?: boolean;
}

export class ChangePasswordDto {
  @IsString()
  currentPassword: string;

  @IsString()
  newPassword: string;
}

export class AssignRoleDto {
  @IsString()
  roleId: string;
}
