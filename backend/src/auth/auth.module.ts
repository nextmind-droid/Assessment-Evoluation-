import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService, TOKEN_LIFETIME_SECONDS } from './auth.service.js';
import { createDemoUsersRepository } from './demo-users.js';
import { getJwtSecret } from './jwt-secret.js';
import { PasswordService } from './password.service.js';
import { TokenService } from './token.service.js';
import { UsersRepository } from './users.repository.js';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: getJwtSecret(),
        signOptions: { expiresIn: TOKEN_LIFETIME_SECONDS },
      }),
    }),
    ThrottlerModule.forRootAsync({
      useFactory: () => ({
        throttlers: [
          {
            ttl: 60000,
            limit: Number(process.env.LOGIN_RATE_LIMIT ?? '5'),
          },
        ],
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    PasswordService,
    TokenService,
    AuthService,
    AuthGuard,
    {
      provide: UsersRepository,
      useFactory: (passwordService: PasswordService) =>
        createDemoUsersRepository(passwordService),
      inject: [PasswordService],
    },
  ],
  exports: [AuthGuard, TokenService],
})
export class AuthModule {}