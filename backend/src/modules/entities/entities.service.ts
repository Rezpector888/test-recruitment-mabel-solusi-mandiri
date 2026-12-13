import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client';
import { getPrismaErrorCode, prisma } from '../../../lib/prisma';
import type { CreateEntityDto } from './dto/create-entity.dto';
import type { FilterEntityDto } from './dto/filter-entity.dto';
import type { UpdateEntityDto } from './dto/update-entity.dto';

@Injectable()
export class EntitiesService {
  async create({ is_master, ...fields }: CreateEntityDto) {
    try {
      return await prisma.entity.create({
        data: { ...fields, isMaster: is_master },
      });
    } catch (error) {
      if (getPrismaErrorCode(error) === 'P2002') {
        throw new ConflictException('Data entitas duplikat.');
      }
      throw error;
    }
  }

  findAll({ segment, search }: FilterEntityDto) {
    const where: Prisma.EntityWhereInput = { segment };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { region: { contains: search } },
        { type: { contains: search } },
      ];
    }

    const orderBy: Prisma.EntityOrderByWithRelationInput[] = [
      { name: 'asc' },
      { type: 'asc' },
      { id: 'asc' },
    ];

    return prisma.$transaction(async (tx) => {
      const master = await tx.entity.findMany({
        where: { ...where, isMaster: true },
        orderBy,
      });
      if (master.length > 0) {
        return master;
      }

      return tx.entity.findMany({
        where: { ...where, activities: { some: {} } },
        orderBy,
      });
    });
  }

  async findOne(id: string) {
    const entity = await prisma.entity.findUnique({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Entitas ${id} tidak ditemukan.`);
    }
    return entity;
  }

  async update(id: string, { is_master, ...fields }: UpdateEntityDto) {
    try {
      return await prisma.entity.update({
        where: { id },
        data: { ...fields, isMaster: is_master },
      });
    } catch (error) {
      switch (getPrismaErrorCode(error)) {
        case 'P2002':
          throw new ConflictException('Data entitas duplikat.');
        case 'P2025':
          throw new NotFoundException(`Entitas ${id} tidak ditemukan.`);
        default:
          throw error;
      }
    }
  }

  async remove(id: string) {
    try {
      return await prisma.entity.delete({ where: { id } });
    } catch (error) {
      if (getPrismaErrorCode(error) === 'P2025') {
        throw new NotFoundException(`Entitas ${id} tidak ditemukan.`);
      }
      throw error;
    }
  }
}
