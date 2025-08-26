// src/password-reset/dtos/reset.dto.ts
import { IsNotEmpty, MinLength } from 'class-validator';
export class ResetDto {
  @IsNotEmpty() verificationId: string; // retornado pelo /verify
  @MinLength(8) newPassword: string;
}
