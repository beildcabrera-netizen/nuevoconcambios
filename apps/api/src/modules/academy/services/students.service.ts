import { Injectable, NotFoundException } from '@nestjs/common';
import { StudentsRepository } from '../repositories/students.repository';
import { CreateStudentDto, UpdateStudentDto, StudentQueryDto } from '../dto/student.dto';

@Injectable()
export class StudentsService {
  constructor(private studentsRepository: StudentsRepository) {}

  async findAll(query: StudentQueryDto) {
    return this.studentsRepository.findAll(query);
  }

  async findById(id: string) {
    const student = await this.studentsRepository.findById(id);
    if (!student) {
      throw new NotFoundException(`Estudiante con ID ${id} no encontrado`);
    }
    return student;
  }

  async findByBarcode(barcode: string) {
    return this.studentsRepository.findByBarcode(barcode);
  }

  async create(data: CreateStudentDto) {
    // Verificar CI duplicado
    const existing = await this.studentsRepository.findAll({ search: data.ci });
    if (existing.data.some(s => s.ci === data.ci)) {
      throw new Error('Ya existe un estudiante con este CI');
    }
    return this.studentsRepository.create(data);
  }

  async update(id: string, data: UpdateStudentDto) {
    await this.findById(id); // Verify exists
    return this.studentsRepository.update(id, data);
  }

  async remove(id: string) {
    await this.findById(id); // Verify exists
    return this.studentsRepository.remove(id);
  }

  async getActiveEnrollment(studentId: string) {
    return this.studentsRepository.getActiveEnrollment(studentId);
  }

  async calculateAge(birthDate: Date): Promise<number> {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }
}
