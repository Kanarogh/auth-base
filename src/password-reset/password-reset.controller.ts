// src/password-reset/password-reset.controller.ts
import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { PasswordResetService } from './password-reset.service';
import { ForgotDto } from './dtos/forgot.dto';
import { VerifyDto } from './dtos/verify.dto';
import { ResetDto } from './dtos/reset.dto';

@Controller('password')
export class PasswordResetController {
  constructor(private service: PasswordResetService) {}

  @Post('forgot')
  @HttpCode(204)
  async forgot(@Body() dto: ForgotDto) {
    await this.service.request(dto.email);
  }

  @Post('verify')
  async verify(@Body() dto: VerifyDto) {
    return this.service.verify(dto.email, dto.code);
  }

  @Post('reset')
  @HttpCode(204)
  async reset(@Body() dto: ResetDto) {
    await this.service.reset(dto.verificationId, dto.newPassword);
  }
}
