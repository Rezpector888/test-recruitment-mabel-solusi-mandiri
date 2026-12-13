import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../../../generated/prisma/client';
import { getPrismaErrorCode, prisma } from '../../../lib/prisma';
import type { CreateActivityDto } from './dto/create-activity.dto';
import type { FilterActivityDto } from './dto/filter-activity.dto';
import type { UpdateActivityDto } from './dto/update-activity.dto';

const DAY_IN_MS = 86_400_000;

@Injectable()
export class ActivitiesService {
  async create(dto: CreateActivityDto) {
    try {
      return await prisma.activity.create({
        data: {
          entityId: dto.entity_id,
          segment: dto.segment,
          visitDate: dto.visit_date,
          status: dto.status,
          salesName: dto.sales_name,
        },
        include: { entity: true },
      });
    } catch (error) {
      if (getPrismaErrorCode(error) === 'P2003') {
        throw new NotFoundException(
          `Entitas ${dto.entity_id} tidak ditemukan.`,
        );
      }
      throw error;
    }
  }

  findAll({ search, segment, status, from, to }: FilterActivityDto) {
    const where: Prisma.ActivityWhereInput = { segment, status };

    if (search) {
      where.OR = [
        { entity: { name: { contains: search } } },
        { salesName: { contains: search } },
      ];
    }

    if (from || to) {
      where.visitDate = {
        gte: from,
        lt: to && new Date(to.getTime() + DAY_IN_MS),
      };
    }

    return prisma.activity.findMany({
      where,
      include: { entity: true },
      orderBy: [{ visitDate: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: string) {
    const activity = await prisma.activity.findUnique({
      where: { id },
      include: { entity: true },
    });
    if (!activity) {
      throw new NotFoundException(`Aktivitas ${id} tidak ditemukan.`);
    }
    return activity;
  }

  async update(id: string, dto: UpdateActivityDto) {
    try {
      return await prisma.activity.update({
        where: { id },
        data: {
          entityId: dto.entity_id,
          segment: dto.segment,
          visitDate: dto.visit_date,
          status: dto.status,
          salesName: dto.sales_name,
        },
        include: { entity: true },
      });
    } catch (error) {
      switch (getPrismaErrorCode(error)) {
        case 'P2003':
          throw new NotFoundException(
            `Entitas ${dto.entity_id} tidak ditemukan.`,
          );
        case 'P2025':
          throw new NotFoundException(`Aktivitas ${id} tidak ditemukan.`);
        default:
          throw error;
      }
    }
  }

  async remove(id: string) {
    try {
      return await prisma.activity.delete({ where: { id } });
    } catch (error) {
      if (getPrismaErrorCode(error) === 'P2025') {
        throw new NotFoundException(`Aktivitas ${id} tidak ditemukan.`);
      }
      throw error;
    }
  }
}
