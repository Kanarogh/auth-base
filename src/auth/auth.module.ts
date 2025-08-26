import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from '../users/users.module';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';

import { PassportModule } from '@nestjs/passport';
import { JwtAccessStrategy } from './guards/jwt.access.guard';

@Module({
  imports: [
    UsersModule,
    ConfigModule,
    PassportModule,   // 👈 recomendado
    JwtModule.register({}), // usado pelo AuthService p/ assinar tokens
  ],
  providers: [AuthService, JwtAccessStrategy], // 👈 registra a strategy
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}
