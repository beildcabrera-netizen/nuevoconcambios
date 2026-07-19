import { Injectable, NotFoundException } from '@nestjs/common';
import { GroupsRepository } from '../repositories/groups.repository';

@Injectable()
export class GroupsService {
  constructor(private groupsRepository: GroupsRepository) {}

  async findAll() {
    return this.groupsRepository.findAll();
  }

  async findById(id: string) {
    const group = await this.groupsRepository.findById(id);
    if (!group) {
      throw new NotFoundException(`Grupo con ID ${id} no encontrado`);
    }
    return group;
  }

  async create(data: any) {
    // Validar que el profesor existe y tiene el rol adecuado
    if (data.professorId) {
      // Aquí podrías validar contra el módulo IAM
    }
    return this.groupsRepository.create(data);
  }

  async update(id: string, data: any) {
    await this.findById(id);
    return this.groupsRepository.update(id, data);
  }

  async remove(id: string) {
    await this.findById(id);
    return this.groupsRepository.remove(id);
  }

  async getOccupancy(id: string) {
    const occupancy = await this.groupsRepository.getOccupancy(id);
    if (!occupancy) {
      throw new NotFoundException(`Grupo con ID ${id} no encontrado`);
    }
    return occupancy;
  }

  async checkScheduleConflict(
    groupId: string,
    scheduleStart: string,
    scheduleEnd: string,
    days: string[],
    excludeGroupId?: string,
  ) {
    return this.groupsRepository.checkScheduleConflict(
      groupId,
      scheduleStart,
      scheduleEnd,
      days,
      excludeGroupId,
    );
  }
}
