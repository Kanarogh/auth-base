// src/auth/auth.controller.ts
import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupDto } from './dtos/signup.dto';
import { LoginDto } from './dtos/login.dto';
import { RefreshDto } from './dtos/refresh.dto';
import { JwtAccessGuard } from './guards/jwt.access.guard';


@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('signup')
  async signup(@Body() dto: SignupDto) {
    return this.auth.signup(dto.nome, dto.email, dto.senha);
  }

  @Post('login')
  async login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.senha);
  }

  @Post('refresh')
  async refresh(@Body() dto: RefreshDto) {
    return this.auth.refresh(dto.refreshToken);
  }

@UseGuards(JwtAccessGuard)
@Post('logout-all')
@HttpCode(204)
async logoutAll(@Req() req: any) {
  await this.auth.logoutAll(Number(req.user.sub));   // 👈 garante number
}
  @UseGuards(JwtAccessGuard)
  @Get('/me')
  me(@Req() req: any) { return { user: req.user }; }
}
