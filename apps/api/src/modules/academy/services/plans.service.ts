import { Injectable, NotFoundException } from '@nestjs/common';
import { PlansRepository } from '../repositories/plans.repository';

@Injectable()
export class PlansService {
  constructor(private plansRepository: PlansRepository) {}

  async findAll(activeOnly = false) {
    return this.plansRepository.findAll(activeOnly);
  }

  async findById(id: string) {
    const plan = await this.plansRepository.findById(id);
    if (!plan) {
      throw new NotFoundException(`Plan con ID ${id} no encontrado`);
    }
    return plan;
  }

  async create(data: any) {
    return this.plansRepository.create(data);
  }

  async update(id: string, data: any) {
    await this.findById(id);
    return this.plansRepository.update(id, data);
  }

  async remove(id: string) {
    await this.findById(id);
    return this.plansRepository.remove(id);
  }
}
