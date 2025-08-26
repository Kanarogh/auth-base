// src/users/users.controller.ts
import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
  NotFoundException,
  ForbiddenException,
  Req,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { IsOptional, IsString } from 'class-validator';
import { JwtAccessGuard } from 'src/auth/guards/jwt.access.guard';
// use o path que existir no seu projeto (relativo ou com alias):
 // ou 'src/auth/guards/jwt-access.guard'

class UpdateMeDto {
  @IsOptional() @IsString() name?: string;
}

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @UseGuards(JwtAccessGuard)
  @Get('me')
  async me(@Req() req: any) {
    const userId = Number(req.user.sub); // 👈 garante number
    const user = await this.users.findById(userId);
    if (!user) throw new NotFoundException('Usuário não encontrado');
    const { id, name, email, role, createdAt, updatedAt } = user;
    return { user: { id, name, email, role, createdAt, updatedAt } };
  }

  @UseGuards(JwtAccessGuard)
  @Patch('me')
  async updateMe(@Body() dto: UpdateMeDto, @Req() req: any) {
    const userId = Number(req.user.sub); // 👈 number
    const user = await this.users.findById(userId);
    if (!user) throw new NotFoundException('Usuário não encontrado');

    const updated = await this.users['prisma'].user.update({
      where: { id: userId },
      data: { name: dto.name ?? user.name },
      select: { id: true, name: true, email: true, role: true, createdAt: true, updatedAt: true },
    });
    return { user: updated };
  }

  @UseGuards(JwtAccessGuard)
  @Get(':id')
  async findById(@Param('id') idParam: string, @Req() req: any) {
    const id = Number(idParam);        // 👈 number
    const meId = Number(req.user.sub); // 👈 number
    if (meId !== id) throw new ForbiddenException('Acesso negado');

    const user = await this.users.findById(id);
    if (!user) throw new NotFoundException('Usuário não encontrado');
    const { name, email, role, createdAt, updatedAt } = user;
    return { user: { id, name, email, role, createdAt, updatedAt } };
  }
}
