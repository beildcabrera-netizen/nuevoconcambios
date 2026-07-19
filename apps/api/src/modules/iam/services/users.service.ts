import { Injectable, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { UsersRepository } from '../repositories/users.repository';
import { CreateUserDto, UpdateUserDto, ChangePasswordDto } from '../dto/create-user.dto';
import { User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private usersRepository: UsersRepository) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    // Verificar si el CI ya existe
    const existingByCi = await this.usersRepository.findByCi(createUserDto.ci);
    if (existingByCi) {
      throw new ConflictException('El CI ya está registrado');
    }

    // Verificar si el email ya existe
    const existingByEmail = await this.usersRepository.findByEmail(createUserDto.email);
    if (existingByEmail) {
      throw new ConflictException('El email ya está registrado');
    }

    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // Crear usuario
    return this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });
  }

  async findAll(filters: any) {
    return this.usersRepository.findAll(filters);
  }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return user;
  }

  async findByBarcode(barcode: string): Promise<User> {
    const user = await this.usersRepository.findByBarcode(barcode);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado con este código de barras');
    }
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    // Verificar que el usuario existe
    const existingUser = await this.usersRepository.findById(id);
    if (!existingUser) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Si cambia el email, verificar que no exista otro con ese email
    if (updateUserDto.email && updateUserDto.email !== existingUser.email) {
      const existingByEmail = await this.usersRepository.findByEmail(updateUserDto.email);
      if (existingByEmail && existingByEmail.id !== id) {
        throw new ConflictException('El email ya está registrado por otro usuario');
      }
    }

    // Si cambia el CI, verificar que no exista otro con ese CI
    if (updateUserDto.ci && updateUserDto.ci !== existingUser.ci) {
      const existingByCi = await this.usersRepository.findByCi(updateUserDto.ci);
      if (existingByCi && existingByCi.id !== id) {
        throw new ConflictException('El CI ya está registrado por otro usuario');
      }
    }

    return this.usersRepository.update(id, updateUserDto);
  }

  async remove(id: string): Promise<User> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return this.usersRepository.softDelete(id);
  }

  async restore(id: string): Promise<User> {
    return this.usersRepository.restore(id);
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto): Promise<void> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Verificar contraseña actual
    const isMatch = await bcrypt.compare(changePasswordDto.currentPassword, user.password);
    if (!isMatch) {
      throw new BadRequestException('Contraseña actual incorrecta');
    }

    // Hashear nueva contraseña
    const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 10);

    await this.usersRepository.update(userId, { password: hashedPassword });
  }

  async assignRole(userId: string, roleId: string): Promise<User> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return this.usersRepository.update(userId, { roleId });
  }

  async count(): Promise<number> {
    return this.usersRepository.count();
  }

  async getActiveUsersWithAttendance(): Promise<User[]> {
    return this.usersRepository.getActiveUsersWithAttendance();
  }
}
