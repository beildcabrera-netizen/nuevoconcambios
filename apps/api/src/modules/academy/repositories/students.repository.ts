import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateStudentDto, UpdateStudentDto, StudentQueryDto } from '../dto/student.dto';

@Injectable()
export class StudentsRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(query: StudentQueryDto) {
    const { search, status, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { ci: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status) {
      where.status = status;
    }

    const [data, total] = await Promise.all([
      this.prisma.academyStudent.findMany({
        where,
        skip,
        take: limit,
        include: {
          enrollments: {
            where: { status: 'ACTIVE' },
            include: {
              group: {
                include: {
                  plan: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.academyStudent.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findById(id: string) {
    return this.prisma.academyStudent.findUnique({
      where: { id },
      include: {
        enrollments: {
          orderBy: { createdAt: 'desc' },
          include: {
            group: {
              include: {
                plan: true,
              },
            },
          },
        },
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        attendances: {
          orderBy: { date: 'desc' },
          take: 30,
        },
      },
    });
  }

  async findByBarcode(barcode: string) {
    return this.prisma.academyStudent.findFirst({
      where: { barcode },
      include: {
        enrollments: {
          where: { status: 'ACTIVE' },
          include: {
            group: {
              include: {
                plan: true,
              },
            },
          },
        },
      },
    });
  }

  async create(data: CreateStudentDto) {
    return this.prisma.academyStudent.create({
      data: {
        ...data,
        barcode: data.barcode || `ACAD-${Date.now().toString().slice(-6)}`,
      },
    });
  }

  async update(id: string, data: UpdateStudentDto) {
    return this.prisma.academyStudent.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.academyStudent.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async getActiveEnrollment(studentId: string) {
    return this.prisma.academyEnrollment.findFirst({
      where: {
        studentId,
        status: 'ACTIVE',
      },
      include: {
        group: {
          include: {
            plan: true,
          },
        },
      },
    });
  }
}
