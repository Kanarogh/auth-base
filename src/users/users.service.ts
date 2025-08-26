import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(name: string, email: string, senha: string) {
    const exists = await this.prisma.user.findUnique({ where: { email } });
    if (exists) throw new ConflictException('E-mail já cadastrado');
    const senhaHash = await bcrypt.hash(senha, 10);
    return this.prisma.user.create({ data: { name, email, senhaHash } });
  }

  async findByEmailOrThrow(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new NotFoundException('Usuário não encontrado');
    return user;
  }

  async findById(id: number) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async updatePassword(userId: number, novaSenha: string) {
    const senhaHash = await bcrypt.hash(novaSenha, 10);
    return this.prisma.user.update({
      where: { id: userId },
      data: { senhaHash, tokenVersion: { increment: 1 } },
    });
  }
}
