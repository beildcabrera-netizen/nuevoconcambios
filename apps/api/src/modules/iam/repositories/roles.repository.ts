import { PrismaService } from '@prisma/database';
import { Injectable } from '@nestjs/common';
import { Role } from '@prisma/client';
import { CreateRoleDto, UpdateRoleDto } from '../dto/create-role.dto';

@Injectable()
export class RolesRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateRoleDto): Promise<Role> {
    return this.prisma.role.create({
      data: {
        name: data.name,
        description: data.description,
        attendanceEnabled: data.attendanceEnabled ?? false,
        lateArrivalPolicy: data.lateArrivalPolicy || 'NONE',
        earlyDeparturePolicy: data.earlyDeparturePolicy || 'NONE',
        extraHoursPolicy: data.extraHoursPolicy || 'NONE',
        graceMinutes: data.graceMinutes ?? 0,
        minHoursToPay: data.minHoursToPay ?? 0,
        maxExtraHours: data.maxExtraHours ?? 0,
        autoClockOut: data.autoClockOut ?? false,
        autoClockOutTime: data.autoClockOutTime,
        permissions: data.permissions,
      },
    });
  }

  async findAll(): Promise<Role[]> {
    return this.prisma.role.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string): Promise<Role | null> {
    return this.prisma.role.findUnique({
      where: { id, deletedAt: null },
      include: {
        users: {
          where: { deletedAt: null },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        _count: {
          select: { users: true },
        },
      },
    });
  }

  async findByName(name: string): Promise<Role | null> {
    return this.prisma.role.findFirst({
      where: { name, deletedAt: null },
    });
  }

  async update(id: string, data: UpdateRoleDto): Promise<Role> {
    return this.prisma.role.update({
      where: { id, deletedAt: null },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  async softDelete(id: string): Promise<Role> {
    // Verificar que no tenga usuarios activos
    const userCount = await this.prisma.user.count({
      where: { roleId: id, deletedAt: null },
    });

    if (userCount > 0) {
      throw new Error('Cannot delete role with active users');
    }

    return this.prisma.role.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  async restore(id: string): Promise<Role> {
    return this.prisma.role.update({
      where: { id },
      data: {
        deletedAt: null,
      },
    });
  }

  async count(): Promise<number> {
    return this.prisma.role.count({
      where: { deletedAt: null },
    });
  }
}
