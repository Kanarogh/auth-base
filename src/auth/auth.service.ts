import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

type JwtPayload = { sub: number; email: string; tv: number };

@Injectable()
export class AuthService {
  constructor(
    private users: UsersService,
    private jwt: JwtService,
    private cfg: ConfigService,
  ) {}

  private signAccess(payload: JwtPayload) {
    return this.jwt.signAsync(payload, {
      secret: this.cfg.get<string>('JWT_ACCESS_SECRET')!,
      expiresIn: this.cfg.get<string>('JWT_ACCESS_TTL') || '10m',
    });
  }
  private signRefresh(payload: JwtPayload) {
    return this.jwt.signAsync(payload, {
      secret: this.cfg.get<string>('JWT_REFRESH_SECRET')!,
      expiresIn: this.cfg.get<string>('JWT_REFRESH_TTL') || '30d',
    });
  }

  async signup(nome: string, email: string, senha: string) {
    const user = await this.users.create(nome, email, senha);
    const tokens = await this.issueTokens(user.id, user.nome, user.email, user.tokenVersion);
    return { ...this.publicUser(user), ...tokens };
  }

  async login(email: string, senha: string) {
    const user = await this.users.findByEmailOrThrow(email);
    const ok = await bcrypt.compare(senha, user.senhaHash);
    if (!ok) throw new UnauthorizedException('Credenciais inválidas');

    const tokens = await this.issueTokens(user.id, user.nome, user.email, user.tokenVersion);
    return { ...this.publicUser(user), ...tokens };
  }

  async refresh(refreshToken: string) {
    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.cfg.get('JWT_REFRESH_SECRET')!,
      });
    } catch {
      throw new UnauthorizedException('Refresh inválido');
    }
    const user = await this.users.findById(payload.sub);
    if (!user) throw new UnauthorizedException('Usuário não existe');
    if (user.tokenVersion !== payload.tv) throw new UnauthorizedException('Token revogado');

    return this.issueTokens(user.id, user.nome, user.email, user.tokenVersion);
  }

  async logoutAll(userId: number) {
    await this.users['prisma'].user.update({
      where: { id: userId },
      data: { tokenVersion: { increment: 1 } },
    });
  }

  private async issueTokens(sub: number, nome: string, email: string, tv: number) {
    const payload: JwtPayload = { sub, email, tv };
    const [accessToken, refreshToken] = await Promise.all([
      this.signAccess(payload),
      this.signRefresh(payload),
    ]);
    return { accessToken, refreshToken };
  }

  private publicUser(user: any) {
    const { id, nome, email, role, createdAt, updatedAt } = user;
    return { id, nome, email, role, createdAt, updatedAt };
  }
}
