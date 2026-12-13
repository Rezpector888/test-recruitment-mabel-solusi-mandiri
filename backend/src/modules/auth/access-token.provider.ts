import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import type { User } from '../../../generated/prisma/client';
import { UsersService } from '../users/users.service';

@Injectable()
export class AccessTokenProvider extends JwtBearerProvider<
  Pick<User, 'id' | 'email'>
> {
  constructor(
    registry: AuthenticationRegistry,
    private readonly usersService: UsersService,
  ) {
    super();
    registry.registerProvider(this);
  }

  protected validate(claims: JwtClaims) {
    return claims.sub ? this.usersService.findProfileById(claims.sub) : null;
  }
}
