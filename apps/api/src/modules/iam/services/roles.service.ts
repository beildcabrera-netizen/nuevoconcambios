import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { RolesRepository } from '../repositories/roles.repository';
import { CreateRoleDto, UpdateRoleDto } from '../dto/create-role.dto';
import { Role } from '@prisma/client';

@Injectable()
export class RolesService {
  constructor(private rolesRepository: RolesRepository) {}

  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    // Verificar si el nombre ya existe
    const existing = await this.rolesRepository.findByName(createRoleDto.name);
    if (existing) {
      throw new ConflictException('El nombre del rol ya está en uso');
    }

    return this.rolesRepository.create(createRoleDto);
  }

  async findAll(): Promise<Role[]> {
    return this.rolesRepository.findAll();
  }

  async findById(id: string): Promise<Role> {
    const role = await this.rolesRepository.findById(id);
    if (!role) {
      throw new NotFoundException('Rol no encontrado');
    }
    return role;
  }

  async update(id: string, updateRoleDto: UpdateRoleDto): Promise<Role> {
    const existingRole = await this.rolesRepository.findById(id);
    if (!existingRole) {
      throw new NotFoundException('Rol no encontrado');
    }

    // Si cambia el nombre, verificar que no exista otro con ese nombre
    if (updateRoleDto.name && updateRoleDto.name !== existingRole.name) {
      const existingByName = await this.rolesRepository.findByName(updateRoleDto.name);
      if (existingByName && existingByName.id !== id) {
        throw new ConflictException('El nombre del rol ya está en uso');
      }
    }

    return this.rolesRepository.update(id, updateRoleDto);
  }

  async remove(id: string): Promise<Role> {
    const role = await this.rolesRepository.findById(id);
    if (!role) {
      throw new NotFoundException('Rol no encontrado');
    }
    return this.rolesRepository.softDelete(id);
  }

  async restore(id: string): Promise<Role> {
    return this.rolesRepository.restore(id);
  }

  async count(): Promise<number> {
    return this.rolesRepository.count();
  }
}
