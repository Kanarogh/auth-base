// src/auth/dtos/refresh.dto.ts
import { IsNotEmpty } from 'class-validator';
export class RefreshDto {
  @IsNotEmpty() refreshToken: string;
}
