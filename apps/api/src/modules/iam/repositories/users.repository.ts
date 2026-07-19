import { PrismaService } from '@prisma/database';
import { Injectable } from '@nestjs/common';
import { User, Role } from '@prisma/client';
import { CreateUserDto, UpdateUserDto } from '../dto/create-user.dto';
import { FilterUsersDto } from '../dto/filter-users.dto';

@Injectable()
export class UsersRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateUserDto & { password: string }): Promise<User> {
    return this.prisma.user.create({
      data: {
        ci: data.ci,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        password: data.password,
        barcode: data.barcode || data.ci,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        roleId: data.roleId,
        paymentType: data.paymentType || 'NONE',
        paymentBase: data.paymentBase || 'ATTENDANCE_HOURS',
        hourlyRate: data.hourlyRate,
        fixedAmount: data.fixedAmount,
        hasSystemAccess: data.hasSystemAccess ?? false,
        isActive: data.isActive ?? true,
      },
    });
  }

  async findAll(filters: FilterUsersDto): Promise<{ users: User[]; total: number }> {
    const { page = 1, limit = 10, search, roleId, isActive } = filters;
    const skip = (page - 1) * limit;

    const where: any = {
      deletedAt: null,
    };

    if (search) {
      where.OR = [
        { ci: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (roleId) {
      where.roleId = roleId;
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: {
          role: {
            select: {
              id: true,
              name: true,
              attendanceEnabled: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { users, total };
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id, deletedAt: null },
      include: {
        role: true,
        attendances: {
          take: 10,
          orderBy: { checkIn: 'desc' },
        },
        timeBlocks: {
          where: { deletedAt: null },
        },
      },
    });
  }

  async findByBarcode(barcode: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: { barcode, deletedAt: null },
      include: {
        role: {
          select: {
            id: true,
            name: true,
            attendanceEnabled: true,
            lateArrivalPolicy: true,
            earlyDeparturePolicy: true,
            extraHoursPolicy: true,
            graceMinutes: true,
            minHoursToPay: true,
            maxExtraHours: true,
          },
        },
        studentProfile: {
          include: {
            enrollments: {
              where: { isActive: true },
              include: {
                group: true,
                plan: true,
              },
            },
          },
        },
      },
    });
  }

  async findByCi(ci: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: { ci, deletedAt: null },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: { email, deletedAt: null },
    });
  }

  async update(id: string, data: UpdateUserDto): Promise<User> {
    return this.prisma.user.update({
      where: { id, deletedAt: null },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  async softDelete(id: string): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
    });
  }

  async restore(id: string): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: {
        deletedAt: null,
        isActive: true,
      },
    });
  }

  async count(): Promise<number> {
    return this.prisma.user.count({
      where: { deletedAt: null },
    });
  }

  async getActiveUsersWithAttendance(): Promise<User[]> {
    return this.prisma.user.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        role: {
          attendanceEnabled: true,
        },
      },
      include: {
        role: true,
      },
    });
  }
}
