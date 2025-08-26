// src/password-reset/password-reset.service.ts
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import { hashString, compareHash, generate6DigitCode } from '../common/crypto.util';

const RESET_CODE_TTL_MINUTES = 15;
const MAX_ATTEMPTS = 5;

@Injectable()
export class PasswordResetService {
  constructor(
    private prisma: PrismaService,
    private users: UsersService,
    private mail: MailService,
  ) {}

  async request(email: string) {
    const user = await this.users.findByEmailOrThrow(email);

    // (Opcional) limpar códigos antigos não usados para esse usuário
    await this.prisma.passwordResetCode.deleteMany({
      where: { userId: user.id, usedAt: null },
    });

    const code = generate6DigitCode();                    // 👉 util
    const codeHash = await hashString(code, 10);          // 👉 util
    const expiresAt = new Date(Date.now() + RESET_CODE_TTL_MINUTES * 60 * 1000);

    await this.prisma.passwordResetCode.create({
      data: { userId: user.id, codeHash, expiresAt },
    });

    await this.mail.sendResetCode(user.email, code);
  }

  async verify(email: string, code: string) {
    const user = await this.users.findByEmailOrThrow(email);

    const record = await this.prisma.passwordResetCode.findFirst({
      where: { userId: user.id, usedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (!record) throw new UnauthorizedException('Código inválido');
    if (record.expiresAt < new Date()) throw new UnauthorizedException('Código expirado');
    if (record.attempts >= MAX_ATTEMPTS) throw new UnauthorizedException('Muitas tentativas');

    const ok = await compareHash(code, record.codeHash);  // 👉 util
    await this.prisma.passwordResetCode.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });

    if (!ok) throw new UnauthorizedException('Código inválido');

    // marca como usado e retorna o próprio id como verificationId
    await this.prisma.passwordResetCode.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    });

    return { verificationId: record.id };
  }

  async reset(verificationId: string, newPassword: string) {
    const rec = await this.prisma.passwordResetCode.findUnique({ where: { id: verificationId } });
    if (!rec || !rec.usedAt) throw new BadRequestException('Verificação inválida');

    // troca senha + derruba refresh antigos (tokenVersion++)
    await this.users.updatePassword(rec.userId, newPassword);

    // limpa todos os códigos do usuário
    await this.prisma.passwordResetCode.deleteMany({ where: { userId: rec.userId } });
  }
}
