import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { getPrismaErrorCode, prisma } from '../../../lib/prisma';

const userProfile = {
  id: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class UsersService {
  async create(dto: CreateUserDto) {
    try {
      return await prisma.user.create({
        data: {
          email: dto.email,
          passwordHash: dto.hash_password,
        },
        select: userProfile,
      });
    } catch (error) {
      if (getPrismaErrorCode(error) === 'P2002') {
        throw new ConflictException('Email sudah digunakan.');
      }
      throw error;
    }
  }

  async findAll() {
    return await prisma.user.findMany({
      omit: {
        passwordHash: true,
      }
    });
  }

  async findOne(id: string) {
    const user = await this.findProfileById(id);
    if (!user) {
      throw new NotFoundException('Akun tidak ditemukan.');
    }
    return user;
  }

  findProfileById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: userProfile,
    });
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }

  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });
  }
}
