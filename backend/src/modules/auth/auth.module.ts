import { AuthenticationModule } from '@nestjs/authentication';
import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { AccessTokenProvider } from './access-token.provider';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    refreshTokens: false;
  }
}

@Module({
  imports: [
    UsersModule,
    AuthenticationModule.forRootAsync({
      useFactory: () => {
        const key = process.env.JWT_SECRET;
        if (!key || Buffer.byteLength(key) < 32) {
          throw new Error('JWT_SECRET harus memiliki minimal 32 byte.');
        }

        return {
          accessToken: {
            key,
            issuer: 'visit-flow',
            audience: 'visit-flow-api',
            ttl: '15m',
          },
          refreshToken: false,
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AccessTokenProvider],
})
export class AuthModule {}
