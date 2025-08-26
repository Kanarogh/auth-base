import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

export type JwtAccessPayload = {
  sub: number;   // ID numérico do usuário
  email: string;
  tv: number;    // tokenVersion
  iat: number;
  exp: number;
};

// Guard que você usa nos controllers: @UseGuards(JwtAccessGuard)
@Injectable()
export class JwtAccessGuard extends AuthGuard('jwt-access') {}

// Strategy que popula req.user
@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt-access') {
  constructor(cfg: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: cfg.get<string>('JWT_ACCESS_SECRET'),
    });
  }

  // O que retornar aqui vira req.user
  async validate(payload: JwtAccessPayload) {
    return { sub: payload.sub, email: payload.email, tv: payload.tv };
  }
}
