import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { UsersService } from '../users/users.service';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  private readonly fallbackPasswordHash: Promise<string>;

  constructor(
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {
    this.fallbackPasswordHash = passwordHasher.hash(
      randomBytes(32).toString('hex'),
    );
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);

    const valid = await this.passwordHasher.verify(
      dto.password,
      user?.passwordHash ?? (await this.fallbackPasswordHash),
    );

    if (!user || !valid) {
      throw new UnauthorizedException('Email atau password salah.');
    }

    const token = await this.tokenService.issue(user.id, {
      claims: { amr: ['pwd'] },
      method: 'password',
    });
    return { ...token, tokenType: 'Bearer' };
  }

  async register(dto: RegisterDto) {
    const passwordHash = await this.passwordHasher.hash(dto.password);
    return this.usersService.create({
      email: dto.email,
      hash_password: passwordHash,
    });
  }
}
